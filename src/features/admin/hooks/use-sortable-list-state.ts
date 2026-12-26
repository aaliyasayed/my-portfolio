'use client';

import { useCallback } from 'react';
import { reorderArray } from '@/features/admin/lib/reorder-array';
import { useStableKeys } from '@/features/admin/hooks/use-stable-keys';

/** Stable keys + reorder handler for admin drag-and-drop lists. */
export function useSortableListState<T>(items: T[], setItems: (items: T[]) => void) {
  const { keys, prepend, removeAt, reorder } = useStableKeys(items.length);

  const handleReorder = useCallback(
    (from: number, to: number) => {
      setItems(reorderArray(items, from, to));
      reorder(from, to);
    },
    [items, setItems, reorder],
  );

  return { keys, prepend, removeAt, handleReorder };
}
