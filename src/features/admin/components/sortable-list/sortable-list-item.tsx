'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ReactNode } from 'react';
import { DragHandle } from './drag-handle';
import styles from './sortable-list.module.scss';

export function SortableListItem({
  id,
  children,
  dragLabel = 'Drag to reorder',
  grouped = false,
}: {
  id: string;
  children: (dragHandle: ReactNode) => ReactNode;
  dragLabel?: string;
  grouped?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      className={[
        grouped && styles.itemGrouped,
        isDragging && styles.itemDragging,
      ]
        .filter(Boolean)
        .join(' ') || undefined}
    >
      {children(
        <DragHandle
          label={dragLabel}
          attributes={attributes}
          listeners={listeners}
          grouped={grouped}
        />,
      )}
    </div>
  );
}
