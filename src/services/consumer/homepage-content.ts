import type { ConsumerBusinessCard, HomepageContent } from "@/domain/consumer/types";
import { describeListing } from "@/lib/business/listing-kind";

/** The busiest neighbourhoods first, each with a handful of its places. */
export function groupByNeighbourhood(
  businesses: Pick<
    ConsumerBusinessCard,
    "slug" | "name" | "suburb" | "description" | "categoryLabel" | "coverImageUrl"
  >[],
  maxGroups = 4,
  maxPlaces = 8,
): HomepageContent["neighbourhoods"] {
  const groups = new Map<string, HomepageContent["neighbourhoods"][number]>();
  for (const business of businesses) {
    const name = business.suburb?.trim();
    if (!name) continue;
    const group = groups.get(name) ?? { name, total: 0, places: [] };
    group.total += 1;
    // Skip repeats of a chain so the short list shows different places.
    const repeated = group.places.some((place) => place.name === business.name);
    if (!repeated && group.places.length < maxPlaces) {
      group.places.push({
        slug: business.slug,
        name: business.name,
        kind: describeListing(business.description, business.categoryLabel).kind,
        photoUrl: business.coverImageUrl ?? null,
      });
    }
    groups.set(name, group);
  }
  return [...groups.values()].sort((a, b) => b.total - a.total).slice(0, maxGroups);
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
