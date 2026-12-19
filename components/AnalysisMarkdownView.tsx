import React, { useState } from 'react';
import { 
  FlaskConical, 
  AlertTriangle, 
  Microscope, 
  Dna, 
  ShieldAlert, 
  Copy, 
  Check, 
  Stethoscope, 
  Layers
} from 'lucide-react';

interface AnalysisMarkdownViewProps {
  content: string;
}

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻',
};

const SUBSCRIPTS: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
};

// Convert common LaTeX math emitted by LLMs into clean readable Unicode text
export const cleanLatexToUnicode = (input: string): string => {
  return input.replace(/\$([^$]+)\$/g, (_match, expr: string) => {
    return expr
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\\mathrm\{([^}]*)\}/g, '$1')
      .replace(/\\,/g, ' ')
      .replace(/\{,\}/g, ',')
      .replace(/\\ge\b|\\geq\b/g, '≥')
      .replace(/\\le\b|\\leq\b/g, '≤')
      .replace(/\\times\b/g, '×')
      .replace(/\\pm\b/g, '±')
      .replace(/\\approx\b/g, '≈')
      .replace(/\^\{([^}]+)\}/g, (_m, exp: string) =>
        exp.split('').map(c => SUPERSCRIPTS[c] ?? c).join('')
      )
      .replace(/\^([0-9+-])/g, (_m, c: string) => SUPERSCRIPTS[c] ?? c)
      .replace(/_\{([^}]+)\}/g, (_m, sub: string) =>
        sub.split('').map(c => SUBSCRIPTS[c] ?? c).join('')
      )
      .replace(/_([0-9])/g, (_m, c: string) => SUBSCRIPTS[c] ?? c)
      .replace(/\\/g, '')
      .trim();
  });
};

// Helper to render bold, italic, bold+italic, code, and test status badges in text
export const renderInlineMarkdown = (rawText: string, keyPrefix = ''): React.ReactNode[] => {
  const text = cleanLatexToUnicode(rawText);
  // Match ***bold italic***, **_bold italic_**, **bold**, __bold__, *italic*, _italic_, `code`
  const regex = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|__[^_]+__|_[^_]+_|`[^`]+`)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;
    const key = `${keyPrefix}${index}`;

    // Bold + Italic: ***text***
    if (part.startsWith('***') && part.endsWith('***') && part.length >= 6) {
      return (
        <strong key={key} className="font-bold italic font-serif text-slate-900">
          {part.slice(3, -3)}
        </strong>
      );
    }

    // Bold: **text** or __text__
    if ((part.startsWith('**') && part.endsWith('**') && part.length >= 4) ||
        (part.startsWith('__') && part.endsWith('__') && part.length >= 4)) {
      const inner = part.slice(2, -2);
      const lower = inner.toLowerCase();

      // Nested italic inside bold: **_Escherichia coli_**
      if ((inner.startsWith('_') && inner.endsWith('_') && inner.length >= 3) ||
          (inner.startsWith('*') && inner.endsWith('*') && inner.length >= 3)) {
        return (
          <strong key={key} className="font-bold italic font-serif text-slate-900">
            {inner.slice(1, -1)}
          </strong>
        );
      }

      // Special pill badges for explicit test results (avoid false positives like "faux positif")
      const isFalsePos = lower.includes('faux');
      if (!isFalsePos && (inner.includes('(+)') || /^positif\b|^positive\b/i.test(inner.trim()))) {
        return (
          <span key={key} className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 mx-0.5">
            {renderInlineMarkdown(inner, `${key}-b-`)}
          </span>
        );
      }
      if (!isFalsePos && (inner.includes('(-)') || /^négatif\b|^négative\b|^negative\b/i.test(inner.trim()))) {
        return (
          <span key={key} className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200 mx-0.5">
            {renderInlineMarkdown(inner, `${key}-b-`)}
          </span>
        );
      }

      return (
        <strong key={key} className="font-bold text-slate-900">
          {renderInlineMarkdown(inner, `${key}-b-`)}
        </strong>
      );
    }

    // Italic: *text* or _text_
    if ((part.startsWith('*') && part.endsWith('*') && part.length >= 2) ||
        (part.startsWith('_') && part.endsWith('_') && part.length >= 2)) {
      return (
        <em key={key} className="italic text-slate-800 font-serif">
          {part.slice(1, -1)}
        </em>
      );
    }

    // Code: `text`
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code key={key} className="px-1.5 py-0.5 bg-slate-100 text-indigo-700 font-mono text-xs rounded border border-slate-200">
          {part.slice(1, -1)}
        </code>
      );
    }

    return <span key={key}>{part}</span>;
  });
};

type BlockType = 
  | { type: 'header'; level: number; text: string }
  | { type: 'divider' }
  | { type: 'list-item'; level: number; text: string; ordered?: boolean; index?: number }
  | { type: 'callout'; title: string; lines: string[] }
  | { type: 'table'; headers: string[]; alignments: ('left' | 'center' | 'right')[]; rows: string[][] }
  | { type: 'paragraph'; text: string };

const parseTableRow = (line: string): string[] => {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map(cell => cell.trim());
};

const isTableSeparator = (line: string): boolean => {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cells = parseTableRow(trimmed);
  return cells.length > 0 && cells.every(c => /^:?-{2,}:?$/.test(c));
};

const parseAlignments = (line: string): ('left' | 'center' | 'right')[] => {
  return parseTableRow(line).map(cell => {
    const starts = cell.startsWith(':');
    const ends = cell.endsWith(':');
    if (starts && ends) return 'center';
    if (ends) return 'right';
    return 'left';
  });
};

export const AnalysisMarkdownView: React.FC<AnalysisMarkdownViewProps> = ({ content }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(cleanLatexToUnicode(content));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Parse lines into logical blocks
  const lines = content.split('\n');
  const blocks: BlockType[] = [];

  let currentCallout: { lines: string[] } | null = null;

  const flushCallout = () => {
    if (currentCallout && currentCallout.lines.length > 0) {
      blocks.push({
        type: 'callout',
        title: currentCallout.lines[0],
        lines: currentCallout.lines.slice(1),
      });
    }
    currentCallout = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushCallout();
      continue;
    }

    // Markdown table detection: header row followed by | --- | --- | separator
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      flushCallout();
      const headers = parseTableRow(trimmed);
      const alignments = parseAlignments(lines[i + 1]);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      i--; // step back so loop increment lands on next unread line
      blocks.push({ type: 'table', headers, alignments, rows });
      continue;
    }

    // Horizontal Rule
    if (/^(\-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushCallout();
      blocks.push({ type: 'divider' });
      continue;
    }

    // Headers
    const headerMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headerMatch) {
      flushCallout();
      const level = headerMatch[1].length;
      const text = headerMatch[2];
      blocks.push({ type: 'header', level, text });
      continue;
    }

    // Blockquotes
    if (trimmed.startsWith('>')) {
      const cleanText = trimmed.replace(/^>\s?/, '');
      if (!currentCallout) {
        currentCallout = { lines: [cleanText] };
      } else {
        currentCallout.lines.push(cleanText);
      }
      continue;
    }

    // Unordered List items (*, -, +)
    const bulletMatch = rawLine.match(/^(\s*)([*+-])\s+(.*)$/);
    if (bulletMatch) {
      flushCallout();
      const indent = bulletMatch[1].length;
      const nestLevel = Math.min(Math.floor(indent / 2), 3);
      blocks.push({ type: 'list-item', level: nestLevel, text: bulletMatch[3], ordered: false });
      continue;
    }

    // Ordered List items (1. 2. etc)
    const orderedMatch = rawLine.match(/^(\s*)(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      flushCallout();
      const indent = orderedMatch[1].length;
      const nestLevel = Math.min(Math.floor(indent / 2), 3);
      blocks.push({ 
        type: 'list-item', 
        level: nestLevel, 
        text: orderedMatch[3], 
        ordered: true, 
        index: parseInt(orderedMatch[2], 10) 
      });
      continue;
    }

    // Normal paragraph line
    flushCallout();
    blocks.push({ type: 'paragraph', text: trimmed });
  }

  flushCallout();

  // Get icon and styling for headers
  const getHeaderStyle = (text: string, level: number) => {
    const lower = text.toLowerCase();

    let icon = <Layers className="w-5 h-5 text-indigo-600" />;
    let badgeColor = 'bg-indigo-50 border-indigo-200 text-indigo-900';

    if (lower.includes('trancher') || lower.includes('différentiel')) {
      icon = <FlaskConical className="w-5 h-5 text-amber-600" />;
      badgeColor = 'bg-amber-50 border-amber-200 text-amber-950 ring-1 ring-amber-300';
    } else if (lower.includes('identification') || lower.includes('probable')) {
      icon = <Microscope className="w-5 h-5 text-teal-600" />;
      badgeColor = 'bg-teal-50 border-teal-200 text-teal-950';
    } else if (lower.includes('résistance') || lower.includes('antibiogramme') || lower.includes('vigilance')) {
      icon = <ShieldAlert className="w-5 h-5 text-rose-600" />;
      badgeColor = 'bg-rose-50 border-rose-200 text-rose-950';
    } else if (lower.includes('clinique') || lower.includes('conduite') || lower.includes('données') || lower.includes('cytolog')) {
      icon = <Stethoscope className="w-5 h-5 text-blue-600" />;
      badgeColor = 'bg-blue-50 border-blue-200 text-blue-950';
    }

    const sizeClass = level === 1 ? 'text-lg font-bold' : level === 2 ? 'text-base font-bold' : 'text-sm font-bold';

    return { icon, badgeColor, sizeClass };
  };

  return (
    <div className="space-y-4 text-slate-800">
      {/* Top action bar: Copy formatted text */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Dna className="w-3.5 h-3.5 text-indigo-500" />
          Rapport Microbiologique Structuré
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          title="Copier le texte complet"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700 font-medium">Copié !</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copier</span>
            </>
          )}
        </button>
      </div>

      {/* Render parsed blocks */}
      <div className="space-y-3">
        {blocks.map((block, idx) => {
          if (block.type === 'header') {
            const { icon, badgeColor, sizeClass } = getHeaderStyle(block.text, block.level);
            return (
              <div 
                key={idx} 
                className={`mt-5 first:mt-1 p-3 rounded-xl border flex items-center gap-3 shadow-xs ${badgeColor}`}
              >
                <div className="p-1.5 bg-white rounded-lg shadow-2xs shrink-0">
                  {icon}
                </div>
                <h4 className={`${sizeClass} tracking-tight`}>
                  {renderInlineMarkdown(block.text, `h-${idx}-`)}
                </h4>
              </div>
            );
          }

          if (block.type === 'table') {
            return (
              <div key={idx} className="my-3 overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
                <table className="w-full text-xs text-left border-collapse bg-white">
                  <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                    <tr>
                      {block.headers.map((header, hIdx) => {
                        const align = block.alignments[hIdx] || 'left';
                        return (
                          <th
                            key={hIdx}
                            className={`px-3 py-2.5 font-bold whitespace-nowrap ${
                              align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left'
                            }`}
                          >
                            {renderInlineMarkdown(header, `th-${idx}-${hIdx}-`)}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                        {block.headers.map((_, cIdx) => {
                          const align = block.alignments[cIdx] || 'left';
                          const cell = row[cIdx] ?? '';
                          return (
                            <td
                              key={cIdx}
                              className={`px-3 py-2 text-slate-700 ${
                                align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left'
                              } ${cIdx === 0 ? 'font-medium text-slate-900' : ''}`}
                            >
                              {renderInlineMarkdown(cell, `td-${idx}-${rIdx}-${cIdx}-`)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          if (block.type === 'divider') {
            return (
              <hr key={idx} className="my-4 border-t border-slate-200/80" />
            );
          }

          if (block.type === 'list-item') {
            const isSub = block.level > 0;
            return (
              <div 
                key={idx} 
                className={`flex items-start gap-2.5 ${isSub ? 'ml-6 text-xs text-slate-700 my-1' : 'ml-1 my-1.5 text-sm'}`}
              >
                {block.ordered ? (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold shrink-0 mt-0.5">
                    {block.index || '•'}
                  </span>
                ) : isSub ? (
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0 mt-1.5 ml-1" />
                ) : (
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-200 text-slate-600 shrink-0 mt-0.5 text-xs font-bold">
                    •
                  </span>
                )}
                <div className="flex-1 leading-relaxed">
                  {renderInlineMarkdown(block.text, `li-${idx}-`)}
                </div>
              </div>
            );
          }

          if (block.type === 'callout') {
            return (
              <div 
                key={idx} 
                className="my-3 p-4 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950 shadow-xs space-y-2"
              >
                <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{renderInlineMarkdown(block.title, `ct-${idx}-`)}</span>
                </div>
                {block.lines.length > 0 && (
                  <div className="text-xs text-amber-900/90 space-y-1.5 pl-6 border-l-2 border-amber-300">
                    {block.lines.map((line, lIdx) => (
                      <div key={lIdx} className="leading-relaxed">
                        {renderInlineMarkdown(line, `cl-${idx}-${lIdx}-`)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          if (block.type === 'paragraph') {
            return (
              <p key={idx} className="text-sm leading-relaxed text-slate-700 my-1.5">
                {renderInlineMarkdown(block.text, `p-${idx}-`)}
              </p>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
};

export default AnalysisMarkdownView;
