/** Selecting the same card again folds it away; selecting another opens it. */
export function nextPromiseCard(
  current: string | null,
  next: string,
): string | null {
  return current === next ? null : next
}
