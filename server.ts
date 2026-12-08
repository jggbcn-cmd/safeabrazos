import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

type SupportedLang = 'es' | 'ca' | 'en' | 'fr' | 'de';

interface TranslatableArticlePayload {
  id: string;
  title: string;
  subtitle: string;
  authorRole: string;
  publishedDate: string;
  imageCaption: string;
  pullQuote: string;
  bodyParagraphs: string[];
  marginNotes: string[];
}

const LANG_NAMES: Record<SupportedLang, string> = {
  es: 'Spanish',
  ca: 'Catalan',
  en: 'English',
  fr: 'French',
  de: 'German',
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isSupportedLang(value: unknown): value is SupportedLang {
  return value === 'es' || value === 'ca' || value === 'en' || value === 'fr' || value === 'de';
}

function sanitizeArticlePayload(raw: unknown): TranslatableArticlePayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || !obj.id.trim()) return null;

  const toStr = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
  const toStrArr = (v: unknown, maxItems: number, maxLen: number) =>
    Array.isArray(v)
      ? v
          .filter((item): item is string => typeof item === 'string')
          .slice(0, maxItems)
          .map((item) => item.slice(0, maxLen))
      : [];

  return {
    id: obj.id.slice(0, 128),
    title: toStr(obj.title, 200),
    subtitle: toStr(obj.subtitle, 400),
    authorRole: toStr(obj.authorRole, 150),
    publishedDate: toStr(obj.publishedDate, 60),
    imageCaption: toStr(obj.imageCaption, 300),
    pullQuote: toStr(obj.pullQuote, 500),
    bodyParagraphs: toStrArr(obj.bodyParagraphs, 20, 2000),
    marginNotes: toStrArr(obj.marginNotes, 8, 400),
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProduction = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/translate-articles', async (req, res) => {
    const body = req.body as { targetLang?: unknown; articles?: unknown } | undefined;
    if (!body || !isSupportedLang(body.targetLang)) {
      res.status(400).json({ error: 'Invalid targetLang.' });
      return;
    }

    if (!Array.isArray(body.articles) || body.articles.length === 0) {
      res.json({ translations: [] });
      return;
    }

    const sanitized = body.articles
      .slice(0, 20)
      .map(sanitizeArticlePayload)
      .filter((item): item is TranslatableArticlePayload => item !== null);

    if (sanitized.length === 0) {
      res.json({ translations: [] });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const targetLanguageName = LANG_NAMES[body.targetLang];
    const systemInstruction =
      `You are a professional editorial translator for the cultural and safety observatory "Safe Abrazos". ` +
      `Translate every article in the JSON input array into natural, accurate ${targetLanguageName}. ` +
      `Preserve each article's exact "id", preserve the paragraph count in "bodyParagraphs" and note count in "marginNotes", ` +
      `preserve any inline formatting markers exactly as written ([b]...[/b], [i]...[/i], [u]...[/u], [s]...[/s], [mark]...[/mark], [color=#HEX]...[/color], leading "## ", leading "- "), ` +
      `keep the brand name "Safe Abrazos" untranslated, and keep tango terms ("milonga", "tanda", "cabeceo", "práctica") natural in ${targetLanguageName}. ` +
      `If an article is already in ${targetLanguageName}, keep its exact wording without altering its meaning. ` +
      `If an optional string field such as "pullQuote" or "imageCaption" is empty, return an empty string.`;

    const responseSchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          authorRole: { type: Type.STRING },
          publishedDate: { type: Type.STRING },
          imageCaption: { type: Type.STRING },
          pullQuote: { type: Type.STRING },
          bodyParagraphs: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          marginNotes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'id',
          'title',
          'subtitle',
          'authorRole',
          'publishedDate',
          'imageCaption',
          'pullQuote',
          'bodyParagraphs',
          'marginNotes',
        ],
      },
    };

    const callTranslationModel = async (
      model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite',
      thinkingLevel: ThinkingLevel
    ) => {
      return ai.models.generateContent({
        model,
        contents: JSON.stringify(sanitized),
        config: {
          thinkingConfig: { thinkingLevel },
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
    };

    const isTransientError = (err: unknown): boolean => {
      const msg = err instanceof Error ? err.message : String(err);
      return (
        msg.includes('503') ||
        msg.includes('429') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('high demand') ||
        msg.includes('DEADLINE_EXCEEDED')
      );
    };

    try {
      const attempts: Array<{
        model: 'gemini-3.1-flash-lite' | 'gemini-4-hydrogen';
        thinkingLevel: ThinkingLevel;
        delayMs: number;
      }> = [
        { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayMs: 0 },
        { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayMs: 300 },
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 600 },
      ];

      let responseText: string | undefined;
      let lastError: unknown;

      for (const attempt of attempts) {
        if (attempt.delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
        }
        try {
          const response = await callTranslationModel(attempt.model, attempt.thinkingLevel);
          responseText = response.text;
          break;
        } catch (err) {
          lastError = err;
          if (!isTransientError(err)) {
            throw err;
          }
          console.warn(`Translation attempt with ${attempt.model} hit transient error, retrying...`);
        }
      }

      if (responseText === undefined) {
        throw lastError instanceof Error ? lastError : new Error('Translation failed after retries.');
      }

      const cleaned = responseText
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      const parsed = JSON.parse(cleaned || '[]') as unknown;
      if (!Array.isArray(parsed)) {
        res.status(502).json({ error: 'Unexpected translation payload format.' });
        return;
      }

      res.json({ translations: parsed });
    } catch (err) {
      console.error('Article translation error:', err);
      const message = err instanceof Error ? err.message : 'Translation request failed.';
      res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
