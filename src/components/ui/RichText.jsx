import { Fragment } from 'react';
import Formula from './Formula';

/**
 * Renders data-file strings with a tiny, safe markup (no innerHTML):
 *   [[MgCl₂]]   → <Formula>MgCl₂</Formula>
 *   **نص**      → <b>نص</b>
 *   \n          → line break
 * Non-string children (JSX) pass through untouched.
 */
const TOKEN = /(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|\n)/g;

export function renderRich(text, keyPrefix = 'r') {
  if (text == null) return null;
  if (typeof text !== 'string') return text;
  return text.split(TOKEN).map((part, i) => {
    const k = `${keyPrefix}${i}`;
    if (!part) return null;
    if (part === '\n') return <br key={k} />;
    if (part.startsWith('[[') && part.endsWith(']]')) return <Formula key={k}>{part.slice(2, -2)}</Formula>;
    if (part.startsWith('**') && part.endsWith('**'))
      return <b key={k}>{renderRich(part.slice(2, -2), `${k}b`)}</b>;
    return <Fragment key={k}>{part}</Fragment>;
  });
}

export default function RichText({ text, as: Tag = 'span', className = '' }) {
  return <Tag className={className}>{renderRich(text)}</Tag>;
}

/** Strip markup → plain text (for clipboard / aria-labels). */
export const plainText = (text) =>
  typeof text === 'string' ? text.replace(/\[\[|\]\]|\*\*/g, '') : '';
