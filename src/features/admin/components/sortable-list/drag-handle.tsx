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
      <svg className={styles.dragIcon} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <circle cx="9" cy="7" r="1.25" />
        <circle cx="15" cy="7" r="1.25" />
        <circle cx="9" cy="12" r="1.25" />
        <circle cx="15" cy="12" r="1.25" />
        <circle cx="9" cy="17" r="1.25" />
        <circle cx="15" cy="17" r="1.25" />
      </svg>
    </button>
  );
}
