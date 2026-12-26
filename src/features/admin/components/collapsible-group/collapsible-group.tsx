'use client';

import { useId, useState, type ReactNode } from 'react';
import { Card } from '@/components/card';
import { DeleteButton } from '@/features/admin/components/icon-button';
import styles from './collapsible-group.module.scss';

export function CollapsibleGroup({
  title,
  summary,
  defaultOpen = false,
  children,
  dragHandle,
  onRemove,
  removeLabel = 'Remove',
}: {
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  dragHandle?: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  const panelId = `${uid}-panel`;

  return (
    <Card variant="gradient" padding="none" radius="md" hoverable={false} className={styles.collapsible}>
      <div className={styles.collapsibleHeader}>
        {dragHandle}
        <button
          type="button"
          className={styles.collapsibleTrigger}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`${styles.collapsibleChevron} ${open ? styles.collapsibleChevronOpen : ''}`} aria-hidden />
          <span className={styles.collapsibleTitles}>
            <span className={styles.collapsibleTitle}>{title}</span>
            {summary && <span className={styles.collapsibleSummary}>{summary}</span>}
          </span>
        </button>
        {onRemove && (
          <div className={styles.collapsibleActions}>
            <DeleteButton
              onClick={onRemove}
              label={removeLabel}
              confirmMessage={`Remove "${title}"? This cannot be undone.`}
            />
          </div>
        )}
      </div>
      <div
        id={panelId}
        className={`${styles.collapsibleBody} ${open ? styles.collapsibleBodyOpen : ''}`}
        hidden={!open}
      >
        <div className={styles.collapsibleInner}>{children}</div>
      </div>
    </Card>
  );
}
