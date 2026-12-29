'use client';

import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { DeleteButton } from '@/features/admin/components/icon-button';
import { SortableList, SortableListItem } from '@/features/admin/components/sortable-list';
import { reorderArray } from '@/features/admin/lib/reorder-array';
import { useStableKeys } from '@/features/admin/hooks/use-stable-keys';
import { RichTextEditor } from '@/features/admin/components/rich-text-editor';
import type { MetricItem } from '@/lib/types';
import styles from './form-fields.module.scss';

function fieldClass(fullWidth?: boolean) {
  return fullWidth ? `${styles.field} ${styles.fieldFull}` : styles.field;
}

export function FieldRow({ children }: { children: ReactNode }) {
  return <div className={styles.fieldRow}>{children}</div>;
}

export function FieldRow3({ children }: { children: ReactNode }) {
  return <div className={styles.fieldRow3}>{children}</div>;
}

export function SyncNotice({
  title = 'Single source of truth',
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.syncNotice} role="note">
      <span className={styles.syncDot} aria-hidden="true" />
      <div className={styles.syncBody}>
        <strong className={styles.syncTitle}>{title}:</strong>{' '}
        <span>{children}</span>
      </div>
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  hint,
  placeholder,
  fullWidth,
  maxLength,
  showCount,
  action,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  hint?: string;
  placeholder?: string;
  fullWidth?: boolean;
  maxLength?: number;
  showCount?: number;
  action?: ReactNode;
}) {
  const overLimit = typeof showCount === 'number' && value.length > showCount;
  return (
    <div className={fieldClass(fullWidth)}>
      <div className={styles.labelRow}>
        <label className={styles.label}>{label}</label>
        {action}
        {typeof showCount === 'number' && (
          <span className={`${styles.charCount} ${overLimit ? styles.charCountOver : ''}`}>
            {value.length}/{showCount}
          </span>
        )}
      </div>
      <input
        className={styles.input}
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  fullWidth,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
  hint?: string;
  fullWidth?: boolean;
}) {
  return (
    <div className={fieldClass(fullWidth)}>
      <label className={styles.label}>{label}</label>
      <select
        className={`${styles.select} ${styles.selectFull}`}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

export function RichTextField({
  label,
  value,
  onChange,
  hint,
  minHeight,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  minHeight?: number;
}) {
  return (
    <div className={fieldClass(true)}>
      <RichTextEditor label={label} value={value} onChange={onChange} hint={hint} minHeight={minHeight} />
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  hint,
  placeholder,
  showCount,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
  showCount?: number;
}) {
  const overLimit = typeof showCount === 'number' && value.length > showCount;
  return (
    <div className={fieldClass(true)}>
      <div className={styles.labelRow}>
        <label className={styles.label}>{label}</label>
        {typeof showCount === 'number' && (
          <span className={`${styles.charCount} ${overLimit ? styles.charCountOver : ''}`}>
            {value.length}/{showCount}
          </span>
        )}
      </div>
      <textarea
        className={styles.textarea}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  fullWidth,
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  fullWidth?: boolean;
  hint?: string;
}) {
  return (
    <div className={fieldClass(fullWidth)}>
      <label className={styles.label}>{label}</label>
      <input
        className={styles.input}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className={styles.checkboxRow}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function NestedGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card variant="gradient" padding="md" radius="md" hoverable={false} className={`${styles.group} ${styles.fieldFull}`}>
      <h3 className={styles.groupTitle}>{title}</h3>
      {children}
    </Card>
  );
}

export function TagChipsInput({
  label,
  items,
  onChange,
  placeholder = 'Type and press Enter…',
  hint,
  fullWidth = true,
  suggestions,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  hint?: string;
  fullWidth?: boolean;
  suggestions?: string[];
}) {
  const [draft, setDraft] = useState('');

  const commit = (raw: string) => {
    const parts = raw
      .split(/[,•·]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const existingLower = new Set(items.map((i) => i.toLowerCase()));
    const next = [...items];
    for (const part of parts) {
      if (!existingLower.has(part.toLowerCase())) {
        next.push(part);
        existingLower.add(part.toLowerCase());
      }
    }
    onChange(next);
    setDraft('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit(draft);
    } else if (e.key === 'Backspace' && !draft && items.length > 0) {
      onChange(items.slice(0, -1));
    }
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const availableSuggestions = (suggestions ?? []).filter(
    (s) => !items.some((i) => i.toLowerCase() === s.toLowerCase()),
  );

  return (
    <div className={fieldClass(fullWidth)}>
      <div className={styles.labelRow}>
        <span className={styles.label}>{label}</span>
        <span className={styles.charCount}>{items.length}</span>
      </div>
      <div className={styles.chipBox}>
        {items.map((tag, idx) => (
          <span key={`${tag}-${idx}`} className={styles.chip}>
            <span>{tag}</span>
            <button
              type="button"
              className={styles.chipRemove}
              aria-label={`Remove ${tag}`}
              onClick={() => removeAt(idx)}
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          className={styles.chipInput}
          value={draft}
          placeholder={items.length === 0 ? placeholder : 'Add more…'}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (draft.trim()) commit(draft);
          }}
          aria-label={label}
        />
      </div>
      {availableSuggestions.length > 0 && (
        <div className={styles.chipSuggestions}>
          {availableSuggestions.slice(0, 8).map((s) => (
            <button
              key={s}
              type="button"
              className={styles.chipSuggestionBtn}
              onClick={() => commit(s)}
            >
              + {s}
            </button>
          ))}
        </div>
      )}
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

export function MetricsListEditor({
  label = 'Metrics',
  items,
  onChange,
  hint,
}: {
  label?: string;
  items: MetricItem[];
  onChange: (next: MetricItem[]) => void;
  hint?: string;
}) {
  const updateAt = (index: number, patch: Partial<MetricItem>) => {
    const next = [...items];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const add = () => {
    onChange([...items, { label: '', value: '' }]);
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className={fieldClass(true)}>
      <div className={styles.labelRow}>
        <span className={styles.label}>{label}</span>
        <button type="button" className={styles.inlineAddBtn} onClick={add}>
          + Add metric
        </button>
      </div>
      {items.length > 0 ? (
        <div className={styles.metricsEditorList}>
          {items.map((metric, idx) => (
            <div key={idx} className={styles.metricsEditorRow}>
              <input
                className={styles.input}
                placeholder="Label (e.g. LCP)"
                value={metric.label}
                aria-label={`Metric ${idx + 1} label`}
                onChange={(e) => updateAt(idx, { label: e.target.value })}
              />
              <input
                className={styles.input}
                placeholder="Value (e.g. <1.2s)"
                value={metric.value}
                aria-label={`Metric ${idx + 1} value`}
                onChange={(e) => updateAt(idx, { value: e.target.value })}
              />
              <DeleteButton
                onClick={() => removeAt(idx)}
                label={`Remove metric ${metric.label || idx + 1}`}
                confirmMessage={`Remove metric "${metric.label || `#${idx + 1}`}"?`}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className={styles.hint}>No metrics yet. Click “+ Add metric” to highlight outcomes.</p>
      )}
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

export function StringListEditor({
  label,
  items,
  onChange,
  addLabel = 'Add line',
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  addLabel?: string;
}) {
  const update = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const lineKeys = useStableKeys(items.length);

  const remove = (index: number) => {
    lineKeys.removeAt(index);
    onChange(items.filter((_, i) => i !== index));
  };

  const handleReorder = (from: number, to: number) => {
    onChange(reorderArray(items, from, to));
    lineKeys.reorder(from, to);
  };

  return (
    <div className={fieldClass(true)}>
      <span className={styles.label}>{label}</span>
      <div className={styles.stringListStack}>
        <Button
          type="button"
          variant="primary"
          size="compact"
          className={styles.stringListAdd}
          onClick={() => {
            lineKeys.prepend();
            onChange(['', ...items]);
          }}
          style={{
            transform: 'translateY(0px)',
          }}
        >
          + {addLabel}
        </Button>
        {items.length > 0 && (
          <SortableList
            ids={lineKeys.keys}
            onReorder={handleReorder}
            grouped
            className={styles.stringListItems}
          >
            {items.map((item, index) => (
              <SortableListItem
                key={lineKeys.keys[index]}
                id={lineKeys.keys[index]}
                grouped
                dragLabel={`Reorder ${label} ${index + 1}`}
              >
                {(dragHandle) => (
                  <div
                    className={`${styles.listRow} ${styles.listRowGrouped}`}
                    data-admin-sortable-row
                  >
                    {dragHandle}
                    <div className={styles.listRowField}>
                      <input
                        className={styles.input}
                        value={item}
                        placeholder={`${label} ${index + 1}`}
                        onChange={(e) => update(index, e.target.value)}
                      />
                    </div>
                    <DeleteButton
                      className={styles.listRowEndAction}
                      onClick={() => remove(index)}
                      label={`Remove ${label} ${index + 1}`}
                      confirmMessage={`Remove "${item || `${label} ${index + 1}`}"? This cannot be undone.`}
                    />
                  </div>
                )}
              </SortableListItem>
            ))}
          </SortableList>
        )}
      </div>
    </div>
  );
}

export function BackgroundFields({
  background,
  onChange,
  highlighted,
  onHighlightedChange,
  folder = 'bgs',
}: {
  background?: {
    image: string;
    enabled?: boolean;
    overlay?: 'light' | 'medium' | 'dark';
    isParallax?: boolean;
    isAnimated?: boolean;
    particleDensity?: 'subtle' | 'medium' | 'dense';
  };
  onChange: (bg: {
    image: string;
    enabled?: boolean;
    overlay?: 'light' | 'medium' | 'dark';
    isParallax?: boolean;
    isAnimated?: boolean;
    particleDensity?: 'subtle' | 'medium' | 'dense';
  }) => void;
  highlighted?: boolean;
  onHighlightedChange: (highlighted: boolean) => void;
  folder?: 'bgs' | 'photos';
}) {
  const bg = background ?? { image: '', enabled: false, isParallax: false, isAnimated: false };
  const setImage = (image: string) =>
    onChange({
      ...bg,
      image,
      enabled: image.trim() ? (bg.enabled ?? true) : false,
    });

  return (
    <Card
      variant="gradient"
      padding="sm"
      radius="md"
      hoverable={false}
      className={`${styles.backgroundGroup} ${styles.fieldFull}`}
    >
      <MediaField compact value={bg.image} onChange={setImage} folder={folder} />
      <div className={styles.backgroundControls}>
        <div className={styles.backgroundSelectRow}>
          <label className={styles.backgroundSelect}>
            <span>Overlay</span>
            <select
              className={styles.select}
              value={bg.overlay ?? 'medium'}
              onChange={(e) =>
                onChange({ ...bg, overlay: e.target.value as 'light' | 'medium' | 'dark' })
              }
            >
              <option value="light">Light</option>
              <option value="medium">Medium</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <label className={styles.backgroundSelect}>
            <span>Particles</span>
            <select
              className={styles.select}
              value={bg.particleDensity ?? 'medium'}
              disabled={!bg.isAnimated}
              onChange={(e) =>
                onChange({
                  ...bg,
                  particleDensity: e.target.value as 'subtle' | 'medium' | 'dense',
                })
              }
            >
              <option value="subtle">Subtle</option>
              <option value="medium">Medium</option>
              <option value="dense">Dense</option>
            </select>
          </label>
        </div>
        <div className={styles.backgroundOptions}>
          <CheckboxField
            label="Enabled"
            checked={bg.enabled !== false}
            onChange={(enabled) => onChange({ ...bg, enabled })}
          />
          <CheckboxField
            label="Parallax"
            checked={!!bg.isParallax}
            onChange={(isParallax) => onChange({ ...bg, isParallax })}
          />
          <CheckboxField
            label="Particles"
            checked={!!bg.isAnimated}
            onChange={(isAnimated) => onChange({ ...bg, isAnimated })}
          />
          <CheckboxField
            label="Highlighted"
            checked={!!highlighted}
            onChange={onHighlightedChange}
          />
        </div>
      </div>
    </Card>
  );
}

export type MediaFolder = 'photos' | 'logos' | 'resumes' | 'bgs' | 'projects' | 'case-studies';

export function MediaField({
  label,
  value,
  onChange,
  folder,
  compact,
  fullWidth = true,
  hint,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  folder: MediaFolder;
  compact?: boolean;
  fullWidth?: boolean;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const trimmed = value?.trim() || '';
  const isResume = folder === 'resumes';
  const showImagePreview = !isResume && Boolean(trimmed) && failedSrc !== trimmed;
  const isBrokenImage = !isResume && Boolean(trimmed) && failedSrc === trimmed;
  const showResumeLink = isResume && Boolean(trimmed) && /^(https?:\/\/|\/)/i.test(trimmed);

  const upload = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    setFailedSrc(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      if (data.url) onChange(data.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={isResume ? 'application/pdf,image/*' : 'image/*'}
      hidden
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) void upload(file);
        e.target.value = '';
      }}
    />
  );

  const uploadButton = (
    <Button
      type="button"
      variant="primary"
      size="compact"
      disabled={uploading}
      onClick={() => inputRef.current?.click()}
      title={compact ? `Upload to Cloudflare R2 (${folder}/)` : undefined}
    >
      {uploading ? (compact ? '…' : 'Uploading…') : compact ? 'Upload' : 'Upload to R2'}
    </Button>
  );

  if (compact) {
    return (
      <div className={styles.mediaCompact}>
        <input
          className={styles.input}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Image URL"
          aria-label="Background image URL"
        />
        {fileInput}
        {uploadButton}
        {uploadError && (
          <p className={`${styles.hint} ${styles.hintError} ${styles.mediaCompactError}`}>{uploadError}</p>
        )}
      </div>
    );
  }

  return (
    <div className={fieldClass(fullWidth)}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.mediaRow}>
        {!isResume && (
          <div className={styles.mediaPreview}>
            {showImagePreview ? (
              <>
                <img
                  src={trimmed}
                  alt={label ? `${label} preview` : 'Image preview'}
                  className={styles.mediaPreviewImg}
                  onError={() => setFailedSrc(trimmed)}
                />
                <button
                  type="button"
                  className={styles.mediaClearBtn}
                  onClick={() => {
                    onChange('');
                    setFailedSrc(null);
                  }}
                  aria-label="Clear image"
                  title="Clear image"
                >
                  ×
                </button>
              </>
            ) : isBrokenImage ? (
              <span className={styles.mediaPlaceholder}>Failed</span>
            ) : (
              <span className={styles.mediaPlaceholder}>No image</span>
            )}
          </div>
        )}
        <div className={styles.mediaInputCol}>
          <input
            className={styles.input}
            value={value}
            onChange={(e) => {
              setFailedSrc(null);
              onChange(e.target.value);
            }}
            placeholder={isResume ? 'Resume PDF URL (R2 or /path)' : 'Image URL (R2 or /path)'}
          />
          <div className={styles.mediaActions}>
            {fileInput}
            {uploadButton}
            {showResumeLink && (
              <a
                href={trimmed}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mediaOpenLink}
              >
                PDF ↗
              </a>
            )}
            <span className={styles.hint}>Cloudflare R2 ({folder}/)</span>
          </div>
        </div>
      </div>
      {hint && <p className={styles.hint}>{hint}</p>}
      {uploadError && <p className={`${styles.hint} ${styles.hintError}`}>{uploadError}</p>}
    </div>
  );
}
