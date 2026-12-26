import { sanitizeHtml } from '@/lib/html';
import styles from './html-content.module.scss';

type HtmlTag = 'div' | 'p' | 'span';

/** Avoid invalid `<p><p>…</p></p>` when sanitizeHtml already wrapped block content. */
function htmlForTag(safe: string, tag: HtmlTag): string {
  if (tag !== 'p') return safe;
  const match = safe.trim().match(/^<p(?:\s[^>]*)?>([\s\S]*)<\/p>$/i);
  return match ? match[1] : safe;
}

export function HtmlContent({
  html,
  className = '',
  as: Tag = 'div',
}: {
  html: string;
  className?: string;
  as?: HtmlTag;
}) {
  const safe = sanitizeHtml(html);
  if (!safe) return null;

  const innerHtml = htmlForTag(safe, Tag);

  return (
    <Tag
      className={`${styles.content} ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: innerHtml }}
    />
  );
}
