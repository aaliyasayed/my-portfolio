'use client';

import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core';
import styles from './sortable-list.module.scss';

export function DragHandle({
  label = 'Drag to reorder',
  attributes,
  listeners,
  grouped = false,
}: {
  label?: string;
  attributes: DraggableAttributes;
  listeners?: DraggableSyntheticListeners;
  grouped?: boolean;
}) {
  return (
    <button
      type="button"
      className={[styles.dragHandle, grouped && styles.dragHandleGrouped].filter(Boolean).join(' ')}
      aria-label={label}
      {...attributes}
      {...listeners}
    >
      <svg className={styles.dragIcon} width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <circle cx="9" cy="6" r="1.5" />
        <circle cx="15" cy="6" r="1.5" />
        <circle cx="9" cy="12" r="1.5" />
        <circle cx="15" cy="12" r="1.5" />
        <circle cx="9" cy="18" r="1.5" />
        <circle cx="15" cy="18" r="1.5" />
      </svg>
    </button>
  );
}
