'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { initRichTextParagraphMode, normalizeRichHtml } from '@/lib/html';
import styles from './rich-text-editor.module.scss';

type Command = 'bold' | 'italic' | 'underline' | 'insertUnorderedList' | 'insertOrderedList' | 'createLink' | 'removeFormat';

const TOOLBAR: { cmd: Command; label: string; title: string }[] = [
  { cmd: 'bold', label: 'B', title: 'Bold' },
  { cmd: 'italic', label: 'I', title: 'Italic' },
  { cmd: 'underline', label: 'U', title: 'Underline' },
  { cmd: 'insertUnorderedList', label: '•', title: 'Bullet list' },
  { cmd: 'insertOrderedList', label: '1.', title: 'Numbered list' },
  { cmd: 'createLink', label: 'Link', title: 'Insert link' },
  { cmd: 'removeFormat', label: 'Clear', title: 'Clear formatting' },
];

function readVisualHtml(el: HTMLDivElement | null): string {
  if (!el) return '';
  return normalizeRichHtml(el.innerHTML);
}

export function RichTextEditor({
  label,
  value,
  onChange,
  hint,
  minHeight = 160,
}: {
  label: string;
  value: string;
  onChange: (html: string) => void;
  hint?: string;
  minHeight?: number;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastSyncedHtml = useRef<string | null>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [sourceDraft, setSourceDraft] = useState('');

  const syncFromEditor = useCallback(
    (writeDom = false) => {
      const el = editorRef.current;
      if (!el) return;
      const normalized = readVisualHtml(el);
      lastSyncedHtml.current = normalized;
      onChange(normalized);
      if (writeDom && el.innerHTML !== normalized) {
        el.innerHTML = normalized;
      }
    },
    [onChange]
  );

  const applyHtml = useCallback(
    (html: string) => {
      const normalized = normalizeRichHtml(html);
      lastSyncedHtml.current = normalized;
      onChange(normalized);
    },
    [onChange]
  );

  useEffect(() => {
    const next = value || '';
    if (lastSyncedHtml.current === next) return;

    if (sourceMode) {
      setSourceDraft(next);
      lastSyncedHtml.current = next;
      return;
    }

    const el = editorRef.current;
    if (!el) return;
    const normalized = normalizeRichHtml(next);
    el.innerHTML = normalized;
    lastSyncedHtml.current = normalized;
  }, [value, sourceMode]);

  const runCommand = (cmd: Command) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    initRichTextParagraphMode();

    if (cmd === 'createLink') {
      const url = window.prompt('Link URL (https://…)');
      if (url?.trim()) {
        document.execCommand('createLink', false, url.trim());
      }
    } else {
      document.execCommand(cmd, false);
    }

    syncFromEditor();
  };

  const enterSourceMode = () => {
    const html = readVisualHtml(editorRef.current) || value || '';
    setSourceDraft(html);
    setSourceMode(true);
    lastSyncedHtml.current = html;
  };

  const exitSourceMode = () => {
    const normalized = normalizeRichHtml(sourceDraft);
    lastSyncedHtml.current = null;
    applyHtml(sourceDraft);
    setSourceMode(false);
    requestAnimationFrame(() => {
      const el = editorRef.current;
      if (el) {
        el.innerHTML = normalized;
        lastSyncedHtml.current = normalized;
      }
    });
  };

  const toggleSourceMode = () => {
    if (sourceMode) exitSourceMode();
    else enterSourceMode();
  };

  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.editor}>
        <div className={styles.toolbar} role="toolbar" aria-label={`${label} formatting`}>
          {TOOLBAR.map((item) => (
            <button
              key={item.cmd}
              type="button"
              className={styles.toolBtn}
              title={item.title}
              aria-label={item.title}
              disabled={sourceMode}
              onMouseDown={(e) => {
                e.preventDefault();
                runCommand(item.cmd);
              }}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className={`${styles.toolBtn} ${sourceMode ? styles.toolBtnActive : ''}`}
            title={sourceMode ? 'Back to visual editor' : 'Edit HTML source'}
            aria-pressed={sourceMode}
            onClick={toggleSourceMode}
          >
            {sourceMode ? 'Visual' : 'Source'}
          </button>
        </div>
        {sourceMode ? (
          <textarea
            className={styles.source}
            value={sourceDraft}
            spellCheck={false}
            aria-label={`${label} HTML source`}
            style={{ minHeight }}
            onChange={(e) => {
              const html = e.target.value;
              setSourceDraft(html);
              applyHtml(html);
            }}
          />
        ) : (
          <div
            ref={editorRef}
            className={styles.editable}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline
            style={{ minHeight }}
            onFocus={initRichTextParagraphMode}
            onInput={() => syncFromEditor()}
            onBlur={() => syncFromEditor(true)}
          />
        )}
      </div>
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}
