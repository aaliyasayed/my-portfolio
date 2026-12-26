'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { DeleteButton } from '@/features/admin/components/icon-button';
import { SortableList, SortableListItem } from '@/features/admin/components/sortable-list';
import { reorderArray } from '@/features/admin/lib/reorder-array';
import { useStableKeys } from '@/features/admin/hooks/use-stable-keys';
import { RichTextEditor } from '@/features/admin/components/rich-text-editor';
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

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  hint,
  fullWidth,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  hint?: string;
  fullWidth?: boolean;
}) {
  return (
    <div className={fieldClass(fullWidth)}>
      <label className={styles.label}>{label}</label>
      <input
        className={styles.input}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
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
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <div className={fieldClass(true)}>
      <label className={styles.label}>{label}</label>
      <textarea
        className={styles.textarea}
        rows={rows}
        value={value}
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
  fullWidth,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  fullWidth?: boolean;
}) {
  return (
    <div className={fieldClass(fullWidth)}>
      <label className={styles.label}>{label}</label>
      <input
        className={styles.input}
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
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

export function MediaField({
  label,
  value,
  onChange,
  folder,
  compact,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  folder: 'photos' | 'logos' | 'resumes' | 'bgs';
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setUploading(true);
    setUploadError(null);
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
      accept={folder === 'resumes' ? 'application/pdf,image/*' : 'image/*'}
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
    <div className={fieldClass(true)}>
      {label && <label className={styles.label}>{label}</label>}
      <input
        className={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="R2 public URL"
      />
      <div className={styles.mediaActions}>
        {fileInput}
        {uploadButton}
      </div>
      {uploadError && <p className={`${styles.hint} ${styles.hintError}`}>{uploadError}</p>}
      <p className={styles.hint}>Files are stored in Cloudflare R2 ({folder}/).</p>
    </div>
  );
}
