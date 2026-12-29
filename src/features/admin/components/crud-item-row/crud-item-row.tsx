'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { DeleteButton } from '@/features/admin/components/icon-button';
import styles from './crud-item-row.module.scss';

export interface CrudItemRowProps {
  title: string;
  slug: string;
  meta: string[];
  tags?: string[];
  thumbnail?: string;
  featured?: boolean;
  duplicateSlug?: boolean;
  editHref: string;
  liveHref?: string;
  dragHandle?: ReactNode;
  onToggleFeatured?: () => void;
  onDelete: () => void;
  deleteLabel?: string;
  disabled?: boolean;
}

function StarIcon({ filled }: { filled?: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} aria-hidden>
      <path
        d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ImagePlaceholderIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" />
      <path
        d="m21 15-4.5-4.5a1 1 0 0 0-1.4 0L6 19.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CrudItemRow({
  title,
  slug,
  meta,
  tags = [],
  thumbnail,
  featured = false,
  duplicateSlug = false,
  editHref,
  liveHref,
  dragHandle,
  onToggleFeatured,
  onDelete,
  deleteLabel,
  disabled = false,
}: CrudItemRowProps) {
  const visibleTags = tags.slice(0, 3);
  const extraTagCount = Math.max(0, tags.length - visibleTags.length);
  const cleanMeta = meta.filter((m) => m.trim().length > 0);
  const resolvedDeleteLabel = deleteLabel ?? `Delete ${title || 'item'}`;

  return (
    <article
      className={`${styles.row} ${duplicateSlug ? styles.rowWarning : ''}`}
      data-admin-sortable-row
    >
      <div className={styles.left}>
        {dragHandle && <div className={styles.handleSlot}>{dragHandle}</div>}

        <Link href={editHref} className={styles.thumb} tabIndex={-1} aria-hidden="true">
          {thumbnail?.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbnail} alt="" className={styles.thumbImg} loading="lazy" />
          ) : (
            <span className={styles.thumbPlaceholder}>
              <ImagePlaceholderIcon />
            </span>
          )}
        </Link>

        <div className={styles.info}>
          <div className={styles.titleLine}>
            <Link href={editHref} className={styles.titleLink}>
              {title || 'Untitled'}
            </Link>
            {featured && <span className={styles.featuredBadge}>Featured</span>}
            {duplicateSlug && <span className={styles.warningBadge}>Duplicate slug</span>}
          </div>

          <div className={styles.metaLine}>
            <span className={styles.slug}>/{slug || 'missing-slug'}</span>
            {cleanMeta.map((entry, idx) => (
              <span key={`${entry}-${idx}`} className={styles.metaItem}>
                <span className={styles.metaDot} aria-hidden="true">·</span>
                {entry}
              </span>
            ))}
          </div>

          {visibleTags.length > 0 && (
            <div className={styles.tagRow}>
              {visibleTags.map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tag}
                </span>
              ))}
              {extraTagCount > 0 && <span className={styles.tagMore}>+{extraTagCount}</span>}
            </div>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        {onToggleFeatured && (
          <button
            type="button"
            className={`${styles.iconAction} ${featured ? styles.iconActionActive : ''}`}
            aria-label={featured ? `Unfeature ${title || 'item'}` : `Feature ${title || 'item'}`}
            aria-pressed={featured}
            title={featured ? 'Featured on homepage' : 'Mark as featured'}
            onClick={onToggleFeatured}
            disabled={disabled}
          >
            <StarIcon filled={featured} />
          </button>
        )}

        {liveHref && (
          <a
            href={liveHref}
            target="_blank"
            rel="noreferrer"
            className={styles.iconAction}
            aria-label={`View ${title || 'item'} live`}
            title="View live page"
          >
            <ExternalIcon />
          </a>
        )}

        <Link href={editHref} className={styles.editLink}>
          <PencilIcon />
          <span className={styles.editLabel}>Edit</span>
        </Link>

        <DeleteButton
          onClick={onDelete}
          label={resolvedDeleteLabel}
          confirmTitle="Delete item?"
          confirmMessage={`Delete "${title || 'this item'}"? This will remove it from the live site immediately.`}
          disabled={disabled}
        />
      </div>
    </article>
  );
}
