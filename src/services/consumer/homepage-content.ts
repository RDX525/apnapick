/** A gallery only looks intentional at these sizes: 3, 6, or 7 tiles. */
export function galleryCount(available: number): number {
  if (available >= 7) return 7;
  if (available >= 6) return 6;
  return available >= 3 ? 3 : 0;
}

/** Keep the items whose live count is above zero, in their original order. */
export async function keepLive<T>(
  items: readonly T[],
  count: (item: T) => Promise<number>,
  concurrency = 4,
): Promise<{ item: T; total: number }[]> {
  const live: { item: T; total: number }[] = [];
  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const totals = await Promise.all(batch.map(count));
    batch.forEach((item, index) => {
      const total = totals[index] ?? 0;
      if (total > 0) live.push({ item, total });
    });
  }
  return live;
}
