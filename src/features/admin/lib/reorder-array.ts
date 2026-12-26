/** Moves one item from `from` to `to` index (arrayCopyMutate style). */
export function reorderArray<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [removed] = next.splice(from, 1);
  next.splice(to, 0, removed);
  return next;
}
