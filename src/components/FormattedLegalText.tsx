import type { ReactNode } from 'react';

interface FormattedLegalTextProps {
  text: string;
}

const ARTICLE_CITATION_REGEX =
  /(\*\*[^*]+\*\*|`[^`]+`|\bст\.\s*\d+(?:\.\d+)?(?:\s*(?:ч\.\s*\d+|УК|ПК|АК|ДК|ЭК|ПГО))?|\bСтатья\s+\d+(?:\.\d+)?)/gi;

function renderInline(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of line.matchAll(ARTICLE_CITATION_REGEX)) {
    const token = match[0];
    const index = match.index ?? 0;

    if (index > lastIndex) {
      parts.push(line.slice(lastIndex, index));
    }

    if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      parts.push(
        <strong
          key={`b-${index}`}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {inner}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      const inner = token.slice(1, -1);
      parts.push(
        <code
          key={`c-${index}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-medium text-blue-700 dark:bg-slate-800 dark:text-blue-300"
        >
          {inner}
        </code>
      );
    } else {
      parts.push(
        <span
          key={`art-${index}`}
          className="font-mono font-semibold text-blue-700 dark:text-blue-400"
        >
          {token}
        </span>
      );
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts;
}

export function FormattedLegalText({ text }: FormattedLegalTextProps) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Headings (#, ##, ###, ####)
    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <h4
          key={`h-${i}`}
          className="mt-4 first:mt-0 font-display text-sm font-bold text-slate-900 dark:text-white"
        >
          {renderInline(headingMatch[1])}
        </h4>
      );
      i += 1;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="my-2.5 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    // Unordered list (- item or * item)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2 space-y-1.5 pl-1">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200"
            >
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"
              />
              <span className="min-w-0 flex-1">{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. item)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: { num: string; body: string }[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^(\d+)\.\s+(.+)$/);
        if (m) {
          items.push({ num: m[1], body: m[2] });
        }
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-2 space-y-1.5 pl-0.5">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200"
            >
              <span className="mt-0.5 font-mono text-xs font-semibold text-blue-700 tabular-nums shrink-0 dark:text-blue-400">
                {item.num}.
              </span>
              <span className="min-w-0 flex-1">{renderInline(item.body)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    const paragraphLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p
        key={`p-${i}`}
        className="text-sm leading-relaxed text-slate-700 dark:text-slate-200"
      >
        {renderInline(paragraphLines.join(' '))}
      </p>
    );
  }

  return <div className="space-y-2.5">{blocks}</div>;
}
