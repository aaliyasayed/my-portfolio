'use client';

import { useCallback, useEffect, useState } from 'react';
import { reorderArray } from '@/features/admin/lib/reorder-array';

function newKey() {
  return crypto.randomUUID();
}

/** Stable React keys for list items (supports prepend + remove). */
export function useStableKeys(count: number) {
  const [keys, setKeys] = useState<string[]>(() => Array.from({ length: count }, newKey));

  useEffect(() => {
    setKeys((current) => {
      if (current.length === count) return current;
      if (current.length < count) {
        const added = Array.from({ length: count - current.length }, newKey);
        return [...current, ...added];
      }
      return current.slice(0, count);
    });
  }, [count]);

  const prepend = useCallback(() => {
    setKeys((current) => [newKey(), ...current]);
  }, []);

  const removeAt = useCallback((index: number) => {
    setKeys((current) => current.filter((_, i) => i !== index));
  }, []);

  const reorder = useCallback((from: number, to: number) => {
    setKeys((current) => reorderArray(current, from, to));
  }, []);

  return { keys, prepend, removeAt, reorder };
}
