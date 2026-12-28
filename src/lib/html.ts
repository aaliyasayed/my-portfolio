import { decode } from 'html-entities';

/** Admin rich text: normalize, sanitize, and detect visible content. */

const EMPTY_EDITOR = /^(<br\s*\/?>|\s)*$/i;

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'a',
  'ul',
  'ol',
  'li',
  'h3',
  'h4',
  'blockquote',
  'span',
]);

const GLOBAL_FORBIDDEN =
  /<\s*\/?\s*(script|style|iframe|object|embed|form|input|button|link|meta|base)[\s>]/gi;
const EVENT_HANDLER = /\s+on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const JAVASCRIPT_URL = /(href|src)\s*=\s*("|')\s*javascript:/gi;

export function stripHtmlToText(html: string | undefined | null): string {
  if (!html) return '';
  return decode(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

export function hasRichHtml(html: string | undefined | null): boolean {
  if (!html?.trim()) return false;
  return stripHtmlToText(html).length > 0;
}

function normalizeRichHtmlRegex(html: string): string {
  let out = html
    .replace(/<\s*div(\s[^>]*)?>/gi, '<p>')
    .replace(/<\s*\/\s*div\s*>/gi, '</p>');

  out = out.replace(/<p>\s*<br\s*\/?>\s*<\/p>/gi, '<p><br /></p>');
  out = out.replace(/<p>\s*<\/p>/gi, '');

  return out.trim();
}

function isEmptyBlock(el: Element): boolean {
  const text = el.textContent?.replace(/\u00a0/g, ' ').trim() ?? '';
  if (text) return false;
  return el.querySelector('img, a, ul, ol, li, h3, h4, blockquote') === null;
}

function replaceDivWithParagraph(div: HTMLElement): void {
  const parent = div.parentElement;
  if (!parent) return;

  if (parent.tagName === 'P') {
    while (div.firstChild) {
      parent.insertBefore(div.firstChild, div);
    }
    div.remove();
    return;
  }

  const p = document.createElement('p');
  while (div.firstChild) {
    p.appendChild(div.firstChild);
  }
  div.replaceWith(p);
}

function normalizeRichHtmlDom(html: string): string {
  const root = document.createElement('div');
  root.innerHTML = html;

  const divs = Array.from(root.querySelectorAll('div'));
  divs.forEach((div) => replaceDivWithParagraph(div as HTMLElement));

  root.querySelectorAll('p').forEach((p) => {
    if (isEmptyBlock(p)) p.remove();
  });

  const blockSelector = 'p, ul, ol, h3, h4, blockquote';
  const hasBlock = root.querySelector(blockSelector) !== null;

  if (!hasBlock) {
    const text = root.textContent?.replace(/\u00a0/g, ' ').trim() ?? '';
    if (text) {
      const p = document.createElement('p');
      p.innerHTML = root.innerHTML;
      root.replaceChildren(p);
    }
  }

  return root.innerHTML.trim();
}

export function normalizeRichHtml(html: string | undefined | null): string {
  const trimmed = html?.trim() ?? '';
  if (!trimmed || EMPTY_EDITOR.test(trimmed)) return '';

  if (typeof document === 'undefined') {
    return normalizeRichHtmlRegex(trimmed);
  }

  return normalizeRichHtmlDom(trimmed);
}

export function initRichTextParagraphMode(): void {
  try {
    document.execCommand('defaultParagraphSeparator', false, 'p');
    document.execCommand('insertBrOnReturn', false, 'false');
  } catch {
    // Unsupported in some environments
  }
}

function stripDisallowedTags(html: string): string {
  return html.replace(/<\s*(\/?)\s*([a-z0-9]+)([^>]*)>/gi, (match, slash, tagName) => {
    const tag = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (slash) return `</${tag}>`;

    if (tag === 'a') {
      const hrefMatch = /href\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(match);
      const href = hrefMatch?.[2] ?? hrefMatch?.[3] ?? hrefMatch?.[4] ?? '';
      if (!href || /^javascript:/i.test(href.trim())) return '';
      const safeHref = href.replace(/"/g, '&quot;');
      return `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">`;
    }

    if (tag === 'span') {
      return '<span>';
    }

    return `<${tag}>`;
  });
}

export function sanitizeHtml(html: string): string {
  if (!html?.trim()) return '';

  let safe = normalizeRichHtml(html);
  if (!safe) return '';

  safe = safe
    .replace(GLOBAL_FORBIDDEN, '')
    .replace(EVENT_HANDLER, '')
    .replace(JAVASCRIPT_URL, '');

  safe = stripDisallowedTags(safe);

  if (safe.trim() && !/<\s*(p|ul|ol|h3|h4|blockquote)\b/i.test(safe)) {
    const withBreaks = safe.replace(/\n/g, '<br />');
    return `<p>${withBreaks}</p>`;
  }

  return safe;
}
