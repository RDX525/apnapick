import "server-only";

import { listPublishedBusinesses } from "@/repositories/consumer/business-repository";

/** Listing pages to build ahead of time; the rest are built on first visit, then cached. */
export async function publishedListingParams(): Promise<{ slug: string }[]> {
  try {
    const { items } = await listPublishedBusinesses(200);
    return items.map(({ slug }) => ({ slug }));
  } catch {
    return [];
  }
}
