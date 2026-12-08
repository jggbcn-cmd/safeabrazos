import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Heading2,
  Highlighter,
  Italic,
  List,
  Palette,
  RemoveFormatting,
  Strikethrough,
  Underline,
} from 'lucide-react';
import {
  EDITOR_COLOR_PALETTE,
  parseInlineMarkup,
  resolvePaletteHex,
  type InlineNode,
} from '../utils/richText';

export interface RichTextLabels {
  bold: string;
  italic: string;
  underline: string;
  strike: string;
  highlight: string;
  heading: string;
  list: string;
  color: string;
  clear: string;
  placeholder: string;
}

interface RichTextEditorProps {
  value: string;
  syncKey: number;
  labels: RichTextLabels;
  onChange: (serializedParagraphsText: string) => void;
}

const COLOR_CLASS_BY_HEX = new Map(
  EDITOR_COLOR_PALETTE.map((c) => [c.hex.toUpperCase(), c.textClass])
);

function buildDomFromInlineNodes(nodes: InlineNode[]): Node[] {
  const out: Node[] = [];
  for (const node of nodes) {
    if (node.type === 'text') {
      out.push(document.createTextNode(node.text));
      continue;
    }
    let el: HTMLElement;
    switch (node.type) {
      case 'bold':
        el = document.createElement('strong');
        break;
      case 'italic':
        el = document.createElement('em');
        break;
      case 'underline':
        el = document.createElement('u');
        break;
      case 'strike':
        el = document.createElement('s');
        break;
      case 'mark':
        el = document.createElement('mark');
        el.className = 'bg-[#FEF3C7] text-[#1C1917] px-0.5';
        break;
      case 'color': {
        el = document.createElement('font');
        const hex = resolvePaletteHex(node.hex) || '#881337';
        el.setAttribute('color', hex);
        el.className = COLOR_CLASS_BY_HEX.get(hex.toUpperCase()) || 'text-[#881337]';
        break;
      }
    }
    for (const child of buildDomFromInlineNodes(node.children)) {
      el.appendChild(child);
    }
    out.push(el);
  }
  return out;
}

function populateEditorFromValue(container: HTMLElement, value: string): void {
  const lines = value.split('\n');
  const fragment = document.createDocumentFragment();
  let currentList: HTMLUListElement | null = null;

  const flushList = () => {
    if (currentList) {
      fragment.appendChild(currentList);
      currentList = null;
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('## ')) {
      flushList();
      const h3 = document.createElement('h3');
      h3.className = 'font-serif text-lg font-semibold text-[#1C1917] mt-2 mb-1';
      for (const child of buildDomFromInlineNodes(parseInlineMarkup(trimmed.slice(3).trim()))) {
        h3.appendChild(child);
      }
      fragment.appendChild(h3);
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      if (!currentList) {
        currentList = document.createElement('ul');
        currentList.className = 'list-disc pl-5 my-1.5 space-y-1';
      }
      const li = document.createElement('li');
      for (const child of buildDomFromInlineNodes(parseInlineMarkup(trimmed.slice(2).trim()))) {
        li.appendChild(child);
      }
      currentList.appendChild(li);
    } else {
      flushList();
      const p = document.createElement('p');
      p.className = 'mb-2';
      for (const child of buildDomFromInlineNodes(parseInlineMarkup(trimmed))) {
        p.appendChild(child);
      }
      fragment.appendChild(p);
    }
  }

  flushList();

  if (!fragment.hasChildNodes()) {
    const emptyP = document.createElement('p');
    emptyP.className = 'mb-2';
    emptyP.appendChild(document.createElement('br'));
    fragment.appendChild(emptyP);
  }

  container.replaceChildren(fragment);
}

function serializeInlineNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent || '').replace(/\u00A0/g, ' ');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as HTMLElement;
  const tag = el.tagName.toUpperCase();
  if (tag === 'BR') return '';

  let inner = '';
  for (const child of Array.from(el.childNodes)) {
    inner += serializeInlineNode(child);
  }
  if (!inner) return '';

  let wrapped = inner;

  const styleAttr = el.getAttribute('style') || '';
  const colorAttr = el.getAttribute('color') || '';
  const bgStyle = el.style?.backgroundColor || '';
  const inlineColor = el.style?.color || colorAttr;
  const fontWeight = el.style?.fontWeight || '';
  const fontStyle = el.style?.fontStyle || '';
  const textDec = el.style?.textDecoration || el.style?.textDecorationLine || '';

  const classColorMatch = el.className?.match?.(/text-\[(#[0-9A-Fa-f]{6})\]/);
  const detectedHex =
    (classColorMatch ? classColorMatch[1] : null) ||
    resolvePaletteHex(inlineColor) ||
    resolvePaletteHex(colorAttr);

  const isMark =
    tag === 'MARK' ||
    Boolean(bgStyle && bgStyle !== 'transparent' && bgStyle !== 'rgba(0, 0, 0, 0)') ||
    /background-color\s*:/i.test(styleAttr);

  const isBold =
    tag === 'STRONG' ||
    tag === 'B' ||
    fontWeight === 'bold' ||
    fontWeight === '600' ||
    fontWeight === '700' ||
    Number(fontWeight) >= 600;

  const isItalic = tag === 'EM' || tag === 'I' || fontStyle === 'italic';
  const isUnderline = tag === 'U' || textDec.includes('underline');
  const isStrike =
    tag === 'S' || tag === 'DEL' || tag === 'STRIKE' || textDec.includes('line-through');

  if (detectedHex && (tag === 'FONT' || tag === 'SPAN') && detectedHex !== '#1C1917') {
    wrapped = `[color=${detectedHex}]${wrapped}[/color]`;
  } else if (detectedHex && tag === 'FONT' && detectedHex === '#1C1917') {
    wrapped = `[color=${detectedHex}]${wrapped}[/color]`;
  }
  if (isMark) wrapped = `[mark]${wrapped}[/mark]`;
  if (isStrike) wrapped = `[s]${wrapped}[/s]`;
  if (isUnderline) wrapped = `[u]${wrapped}[/u]`;
  if (isItalic) wrapped = `[i]${wrapped}[/i]`;
  if (isBold) wrapped = `[b]${wrapped}[/b]`;

  return wrapped;
}

function serializeEditorContainer(container: HTMLElement): string {
  const lines: string[] = [];

  const pushInlineLine = (prefix: string, el: Node) => {
    let text = '';
    if (el.nodeType === Node.TEXT_NODE) {
      text = el.textContent || '';
    } else if (el.nodeType === Node.ELEMENT_NODE) {
      for (const child of Array.from(el.childNodes)) {
        text += serializeInlineNode(child);
      }
    }
    const clean = text.trim();
    if (clean) {
      lines.push(prefix ? `${prefix}${clean}` : clean);
    }
  };

  for (const child of Array.from(container.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      pushInlineLine('', child);
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;

    const el = child as HTMLElement;
    const tag = el.tagName.toUpperCase();

    if (tag === 'H1' || tag === 'H2' || tag === 'H3') {
      pushInlineLine('## ', el);
    } else if (tag === 'UL' || tag === 'OL') {
      for (const li of Array.from(el.children)) {
        if (li.tagName.toUpperCase() === 'LI') {
          pushInlineLine('- ', li);
        }
      }
    } else if (tag === 'LI') {
      pushInlineLine('- ', el);
    } else {
      const hasNestedBlocks = Array.from(el.children).some((c) =>
        ['P', 'DIV', 'H1', 'H2', 'H3', 'UL', 'OL', 'LI'].includes(c.tagName.toUpperCase())
      );
      if (hasNestedBlocks) {
        const nested = serializeEditorContainer(el);
        if (nested) lines.push(nested);
      } else {
        pushInlineLine('', el);
      }
    }
  }

  return lines.join('\n');
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  syncKey,
  labels,
  onChange,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showColors, setShowColors] = useState(false);
  const [isEmpty, setIsEmpty] = useState(() => !value.trim());

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    populateEditorFromValue(el, value);
    setIsEmpty(!value.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncKey]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const serialized = serializeEditorContainer(el);
    setIsEmpty(!serialized.trim() && !(el.textContent || '').trim());
    onChange(serialized);
  };

  const runExec = (command: string, arg?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    if (command === 'foreColor') {
      document.execCommand('styleWithCSS', false, 'false');
    }
    document.execCommand(command, false, arg);
    emitChange();
  };

  const toggleHighlight = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!el.contains(range.commonAncestorContainer)) return;

    let ancestor: Node | null = range.commonAncestorContainer;
    let markParent: HTMLElement | null = null;
    while (ancestor && ancestor !== el) {
      if (
        ancestor.nodeType === Node.ELEMENT_NODE &&
        (ancestor as HTMLElement).tagName.toUpperCase() === 'MARK'
      ) {
        markParent = ancestor as HTMLElement;
        break;
      }
      ancestor = ancestor.parentNode;
    }

    if (markParent) {
      const parent = markParent.parentNode;
      if (parent) {
        while (markParent.firstChild) {
          parent.insertBefore(markParent.firstChild, markParent);
        }
        parent.removeChild(markParent);
      }
    } else if (!range.collapsed) {
      const mark = document.createElement('mark');
      mark.className = 'bg-[#FEF3C7] text-[#1C1917] px-0.5';
      try {
        range.surroundContents(mark);
      } catch {
        const extracted = range.extractContents();
        mark.appendChild(extracted);
        range.insertNode(mark);
      }
      sel.removeAllRanges();
      const nextRange = document.createRange();
      nextRange.selectNodeContents(mark);
      sel.addRange(nextRange);
    }
    emitChange();
  };

  const toggleSubheading = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    let inHeading = false;
    if (sel && sel.rangeCount > 0) {
      let node: Node | null = sel.anchorNode;
      while (node && node !== el) {
        if (
          node.nodeType === Node.ELEMENT_NODE &&
          /^H[1-3]$/.test((node as HTMLElement).tagName.toUpperCase())
        ) {
          inHeading = true;
          break;
        }
        node = node.parentNode;
      }
    }
    document.execCommand('formatBlock', false, inHeading ? 'P' : 'H3');
    emitChange();
  };

  const handleClearFormatting = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand('removeFormat');
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const marks = Array.from(el.querySelectorAll('mark'));
      for (const mark of marks) {
        if (sel.containsNode(mark, true)) {
          const parent = mark.parentNode;
          if (parent) {
            while (mark.firstChild) {
              parent.insertBefore(mark.firstChild, mark);
            }
            parent.removeChild(mark);
          }
        }
      }
    }
    emitChange();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const plain = e.clipboardData.getData('text/plain');
    if (!plain) return;
    document.execCommand('insertText', false, plain);
    emitChange();
  };

  return (
    <div className="border border-[#D6CEBE] bg-white">
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-[#FBF9F5] border-b border-[#E6E1D6]">
        <button
          type="button"
          title={labels.bold}
          aria-label={labels.bold}
          onMouseDown={(e) => {
            e.preventDefault();
            runExec('bold');
          }}
          className="p-1.5 text-[#1C1917] hover:bg-[#E6E1D6]/70 cursor-pointer"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          title={labels.italic}
          aria-label={labels.italic}
          onMouseDown={(e) => {
            e.preventDefault();
            runExec('italic');
          }}
          className="p-1.5 text-[#1C1917] hover:bg-[#E6E1D6]/70 cursor-pointer"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          title={labels.underline}
          aria-label={labels.underline}
          onMouseDown={(e) => {
            e.preventDefault();
            runExec('underline');
          }}
          className="p-1.5 text-[#1C1917] hover:bg-[#E6E1D6]/70 cursor-pointer"
        >
          <Underline className="w-4 h-4" />
        </button>
        <button
          type="button"
          title={labels.strike}
          aria-label={labels.strike}
          onMouseDown={(e) => {
            e.preventDefault();
            runExec('strikeThrough');
          }}
          className="p-1.5 text-[#1C1917] hover:bg-[#E6E1D6]/70 cursor-pointer"
        >
          <Strikethrough className="w-4 h-4" />
        </button>

        <span className="w-px h-4 bg-[#D6CEBE] mx-1" aria-hidden="true" />

        <button
          type="button"
          title={labels.highlight}
          aria-label={labels.highlight}
          onMouseDown={(e) => {
            e.preventDefault();
            toggleHighlight();
          }}
          className="p-1.5 text-[#1C1917] hover:bg-[#E6E1D6]/70 cursor-pointer"
        >
          <Highlighter className="w-4 h-4" />
        </button>
        <button
          type="button"
          title={labels.color}
          aria-label={labels.color}
          aria-expanded={showColors}
          onMouseDown={(e) => {
            e.preventDefault();
            setShowColors((prev) => !prev);
          }}
          className={`p-1.5 hover:bg-[#E6E1D6]/70 cursor-pointer ${
            showColors ? 'bg-[#E6E1D6] text-[#881337]' : 'text-[#1C1917]'
          }`}
        >
          <Palette className="w-4 h-4" />
        </button>

        <span className="w-px h-4 bg-[#D6CEBE] mx-1" aria-hidden="true" />

        <button
          type="button"
          title={labels.heading}
          aria-label={labels.heading}
          onMouseDown={(e) => {
            e.preventDefault();
            toggleSubheading();
          }}
          className="p-1.5 text-[#1C1917] hover:bg-[#E6E1D6]/70 cursor-pointer"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          title={labels.list}
          aria-label={labels.list}
          onMouseDown={(e) => {
            e.preventDefault();
            runExec('insertUnorderedList');
          }}
          className="p-1.5 text-[#1C1917] hover:bg-[#E6E1D6]/70 cursor-pointer"
        >
          <List className="w-4 h-4" />
        </button>

        <span className="w-px h-4 bg-[#D6CEBE] mx-1" aria-hidden="true" />

        <button
          type="button"
          title={labels.clear}
          aria-label={labels.clear}
          onMouseDown={(e) => {
            e.preventDefault();
            handleClearFormatting();
          }}
          className="p-1.5 text-[#57534E] hover:text-[#1C1917] hover:bg-[#E6E1D6]/70 cursor-pointer"
        >
          <RemoveFormatting className="w-4 h-4" />
        </button>

        {showColors && (
          <div className="w-full pt-2 mt-1 border-t border-[#E6E1D6] flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#57534E] mr-1">{labels.color}:</span>
            {EDITOR_COLOR_PALETTE.map((opt) => (
              <button
                key={opt.hex}
                type="button"
                title={opt.hex}
                aria-label={`${labels.color} ${opt.hex}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  runExec('foreColor', opt.hex);
                }}
                className={`w-5 h-5 border border-[#D6CEBE] hover:scale-110 transition-transform cursor-pointer ${opt.swatchClass}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="relative">
        {isEmpty && (
          <p className="pointer-events-none absolute top-3 left-3 right-3 text-sm text-[#A8A29E] select-none">
            {labels.placeholder}
          </p>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          onInput={emitChange}
          onPaste={handlePaste}
          className="min-h-[180px] max-h-[360px] overflow-y-auto px-3 py-2.5 text-sm text-[#1C1917] leading-relaxed focus:outline-none [&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-2 [&_h3]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5"
        />
      </div>
    </div>
  );
};
