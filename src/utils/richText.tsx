import React from 'react';

export interface EditorColorOption {
  hex: string;
  labelKey: 'ink' | 'burgundy' | 'teal' | 'amber' | 'blue' | 'red' | 'violet' | 'muted';
  textClass: string;
  swatchClass: string;
}

export const EDITOR_COLOR_PALETTE: EditorColorOption[] = [
  { hex: '#1C1917', labelKey: 'ink', textClass: 'text-[#1C1917]', swatchClass: 'bg-[#1C1917]' },
  { hex: '#881337', labelKey: 'burgundy', textClass: 'text-[#881337]', swatchClass: 'bg-[#881337]' },
  { hex: '#0F766E', labelKey: 'teal', textClass: 'text-[#0F766E]', swatchClass: 'bg-[#0F766E]' },
  { hex: '#B45309', labelKey: 'amber', textClass: 'text-[#B45309]', swatchClass: 'bg-[#B45309]' },
  { hex: '#1D4ED8', labelKey: 'blue', textClass: 'text-[#1D4ED8]', swatchClass: 'bg-[#1D4ED8]' },
  { hex: '#DC2626', labelKey: 'red', textClass: 'text-[#DC2626]', swatchClass: 'bg-[#DC2626]' },
  { hex: '#7C3AED', labelKey: 'violet', textClass: 'text-[#7C3AED]', swatchClass: 'bg-[#7C3AED]' },
  { hex: '#57534E', labelKey: 'muted', textClass: 'text-[#57534E]', swatchClass: 'bg-[#57534E]' },
];

const COLOR_CLASS_BY_HEX = new Map(
  EDITOR_COLOR_PALETTE.map((c) => [c.hex.toUpperCase(), c.textClass])
);

export function resolvePaletteHex(rawColor: string): string | null {
  const trimmed = rawColor.trim();
  if (!trimmed) return null;

  if (/^#[0-9A-Fa-f]{6}$/.test(trimmed)) {
    const upper = trimmed.toUpperCase();
    if (COLOR_CLASS_BY_HEX.has(upper)) return upper;
    return findNearestPaletteHex(
      parseInt(upper.slice(1, 3), 16),
      parseInt(upper.slice(3, 5), 16),
      parseInt(upper.slice(5, 7), 16)
    );
  }

  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return findNearestPaletteHex(
      Number(rgbMatch[1]),
      Number(rgbMatch[2]),
      Number(rgbMatch[3])
    );
  }

  return null;
}

function findNearestPaletteHex(r: number, g: number, b: number): string {
  let bestHex = EDITOR_COLOR_PALETTE[0].hex;
  let bestDist = Infinity;
  for (const opt of EDITOR_COLOR_PALETTE) {
    const cr = parseInt(opt.hex.slice(1, 3), 16);
    const cg = parseInt(opt.hex.slice(3, 5), 16);
    const cb = parseInt(opt.hex.slice(5, 7), 16);
    const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      bestHex = opt.hex;
    }
  }
  return bestHex;
}

export type InlineNode =
  | { type: 'text'; text: string }
  | { type: 'bold'; children: InlineNode[] }
  | { type: 'italic'; children: InlineNode[] }
  | { type: 'underline'; children: InlineNode[] }
  | { type: 'strike'; children: InlineNode[] }
  | { type: 'mark'; children: InlineNode[] }
  | { type: 'color'; hex: string; children: InlineNode[] };

const TAG_PATTERNS: Array<{
  open: RegExp;
  close: string;
  build: (children: InlineNode[], match: RegExpMatchArray) => InlineNode;
}> = [
  {
    open: /^\[b\]/i,
    close: '[/b]',
    build: (children) => ({ type: 'bold', children }),
  },
  {
    open: /^\[i\]/i,
    close: '[/i]',
    build: (children) => ({ type: 'italic', children }),
  },
  {
    open: /^\[u\]/i,
    close: '[/u]',
    build: (children) => ({ type: 'underline', children }),
  },
  {
    open: /^\[s\]/i,
    close: '[/s]',
    build: (children) => ({ type: 'strike', children }),
  },
  {
    open: /^\[mark\]/i,
    close: '[/mark]',
    build: (children) => ({ type: 'mark', children }),
  },
  {
    open: /^\[color=(#[0-9A-Fa-f]{6})\]/i,
    close: '[/color]',
    build: (children, match) => ({
      type: 'color',
      hex: resolvePaletteHex(match[1]) || '#881337',
      children,
    }),
  },
  {
    open: /^\*\*(?=\S)/,
    close: '**',
    build: (children) => ({ type: 'bold', children }),
  },
  {
    open: /^__(?=\S)/,
    close: '__',
    build: (children) => ({ type: 'underline', children }),
  },
  {
    open: /^~~(?=\S)/,
    close: '~~',
    build: (children) => ({ type: 'strike', children }),
  },
  {
    open: /^\*(?=\S)/,
    close: '*',
    build: (children) => ({ type: 'italic', children }),
  },
];

function findClosingIndex(input: string, start: number, closeToken: string): number {
  const lowerClose = closeToken.toLowerCase();
  const isTag = closeToken.startsWith('[');
  if (!isTag) {
    return input.indexOf(closeToken, start);
  }
  const openPrefix = closeToken.replace('[/', '[').slice(0, -1).toLowerCase();
  let depth = 1;
  let i = start;
  while (i < input.length) {
    const slice = input.slice(i).toLowerCase();
    if (slice.startsWith(lowerClose)) {
      depth -= 1;
      if (depth === 0) return i;
      i += closeToken.length;
      continue;
    }
    if (
      slice.startsWith(openPrefix + ']') ||
      slice.startsWith(openPrefix + '=')
    ) {
      depth += 1;
      i += openPrefix.length + 1;
      continue;
    }
    i += 1;
  }
  return -1;
}

export function parseInlineMarkup(input: string, depth = 0): InlineNode[] {
  if (!input) return [];
  if (depth > 8) return [{ type: 'text', text: input }];

  const nodes: InlineNode[] = [];
  let buffer = '';
  let i = 0;

  const flushBuffer = () => {
    if (buffer) {
      nodes.push({ type: 'text', text: buffer });
      buffer = '';
    }
  };

  while (i < input.length) {
    const rest = input.slice(i);
    let matched = false;

    for (const pat of TAG_PATTERNS) {
      const m = rest.match(pat.open);
      if (m) {
        const innerStart = i + m[0].length;
        const closeIdx = findClosingIndex(input, innerStart, pat.close);
        if (closeIdx !== -1) {
          flushBuffer();
          const inner = input.slice(innerStart, closeIdx);
          nodes.push(pat.build(parseInlineMarkup(inner, depth + 1), m));
          i = closeIdx + pat.close.length;
          matched = true;
          break;
        }
      }
    }

    if (!matched) {
      buffer += input[i];
      i += 1;
    }
  }

  flushBuffer();
  return nodes;
}

export function stripInlineMarkup(input: string): string {
  return parseInlineMarkup(input)
    .map((node): string => {
      if (node.type === 'text') return node.text;
      return node.children.map((c) => renderNodeAsPlainText(c)).join('');
    })
    .join('');
}

function renderNodeAsPlainText(node: InlineNode): string {
  if (node.type === 'text') return node.text;
  return node.children.map(renderNodeAsPlainText).join('');
}

function renderInlineNodes(nodes: InlineNode[], keyPrefix = 'n'): React.ReactNode[] {
  return nodes.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (node.type) {
      case 'text':
        return <React.Fragment key={key}>{node.text}</React.Fragment>;
      case 'bold':
        return (
          <strong key={key} className="font-semibold text-[#1C1917]">
            {renderInlineNodes(node.children, key)}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic">
            {renderInlineNodes(node.children, key)}
          </em>
        );
      case 'underline':
        return (
          <u key={key} className="underline underline-offset-4 decoration-[#881337]/60">
            {renderInlineNodes(node.children, key)}
          </u>
        );
      case 'strike':
        return (
          <del key={key} className="line-through text-[#78716C]">
            {renderInlineNodes(node.children, key)}
          </del>
        );
      case 'mark':
        return (
          <mark key={key} className="bg-[#FEF3C7] text-[#1C1917] px-1 py-0.5">
            {renderInlineNodes(node.children, key)}
          </mark>
        );
      case 'color': {
        const cls = COLOR_CLASS_BY_HEX.get(node.hex.toUpperCase()) || 'text-[#881337]';
        return (
          <span key={key} className={cls}>
            {renderInlineNodes(node.children, key)}
          </span>
        );
      }
    }
  });
}

export const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const nodes = parseInlineMarkup(text);
  return <>{renderInlineNodes(nodes)}</>;
};

export const FormattedArticleBody: React.FC<{ paragraphs: string[] }> = ({ paragraphs }) => {
  let dropCapApplied = false;

  const blocks: Array<
    | { kind: 'heading'; text: string }
    | { kind: 'paragraph'; text: string; isFirstBody: boolean }
    | { kind: 'list'; items: string[] }
  > = [];

  for (const raw of paragraphs) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('## ')) {
      blocks.push({ kind: 'heading', text: trimmed.slice(3).trim() });
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      const itemText = trimmed.slice(2).trim();
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === 'list') {
        prev.items.push(itemText);
      } else {
        blocks.push({ kind: 'list', items: [itemText] });
      }
    } else {
      const isFirstBody = !dropCapApplied;
      dropCapApplied = true;
      blocks.push({ kind: 'paragraph', text: trimmed, isFirstBody });
    }
  }

  return (
    <div className="space-y-6">
      {blocks.map((block, idx) => {
        if (block.kind === 'heading') {
          return (
            <h3
              key={idx}
              className="font-serif text-2xl font-semibold text-[#1C1917] pt-3 leading-snug"
            >
              <FormattedText text={block.text} />
            </h3>
          );
        }
        if (block.kind === 'list') {
          return (
            <ul
              key={idx}
              className="list-disc pl-6 space-y-2 text-base sm:text-[17px] text-[#292524] leading-[1.75]"
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  <FormattedText text={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p
            key={idx}
            className={`text-base sm:text-[17px] text-[#292524] leading-[1.8] ${
              block.isFirstBody
                ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#881337]'
                : ''
            }`}
          >
            <FormattedText text={block.text} />
          </p>
        );
      })}
    </div>
  );
};
