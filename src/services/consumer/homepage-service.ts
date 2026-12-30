import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import {
  COMMON_SERVICES,
  DEFAULT_AREAS,
  DEFAULT_CATEGORIES,
  POPULAR_ITEMS,
  SEARCH_CANDIDATES,
} from "@/config/consumer-content";
import type { HomepageContent } from "@/domain/consumer/types";
import { createLogger } from "@/lib/logging/logger";
import { hasSupabaseConfig } from "@/config/env";
import { defaultDiscoveryLocation } from "@/lib/geo/default-location";
import {
  listBusinessesInArea,
  listPublishedBusinesses,
} from "@/repositories/consumer/business-repository";
import { groupByNeighbourhood, keepLive } from "@/services/consumer/homepage-content";
import { createSearchEngine } from "@/services/search/get-search-service";
import type { SearchAnalyticsService } from "@/services/search/search-analytics-service";
import { SearchService } from "@/services/search/search-service";
import { resolveSeoHub } from "@/services/seo/hub-service";

const log = createLogger({ module: "homepage" });

const HOMEPAGE_REVALIDATE_SECONDS = 60 * 30;

/** Shown in place of parent categories while fewer than three have listings. */
const LEAF_CATEGORIES = [
  {
    slug: "restaurants",
    name: "Restaurants",
    description: "Family tables, thalis, and late dinners",
  },
  { slug: "cafes", name: "Cafés", description: "Coffee, bakeries, and light bites" },
  { slug: "barbers", name: "Barbers", description: "Haircuts and grooming" },
] as const;

const AREAS: HomepageContent["areas"] = DEFAULT_AREAS.map((area) => ({ ...area }));

const EMPTY_CONTENT: HomepageContent = {
  searches: [],
  categories: DEFAULT_CATEGORIES.map((category) => ({ ...category, total: null })),
  areas: AREAS,
  popularItems: [],
  neighbourhoods: [],
  services: [],
};

/** Checks run by us, so they must not show up in customer search analytics. */
const silentAnalytics = {
  record: async () => undefined,
} as unknown as SearchAnalyticsService;

async function loadHomepageContent(): Promise<HomepageContent> {
  const search = new SearchService(createSearchEngine(), silentAnalytics);
  const { position } = defaultDiscoveryLocation();
  const radiusM = Number(process.env.SEARCH_DEFAULT_RADIUS_M ?? 12000);

  const countSearch = async (query: string) => {
    const response = await search.search({
      query,
      location: { lat: position.lat, lng: position.lng, radiusM },
      filters: { distanceM: radiusM },
      pageSize: 1,
    });
    return response.total;
  };

  const countHref = async (href: string) => {
    const url = new URL(href, "https://apnapick.com");
    if (url.pathname === "/search") return countSearch(url.searchParams.get("q") ?? "");
    const [categorySlug, areaSlug, facetSlug, itemSlug] = url.pathname
      .split("/")
      .filter(Boolean);
    if (!categorySlug) return 0;
    const hub = await resolveSeoHub({ categorySlug, areaSlug, facetSlug, itemSlug });
    return hub?.businessCount ?? 0;
  };
  const countCategory = (category: { slug: string }) =>
    countHref(`/${category.slug}/pune`);

  const searches = await keepLive(SEARCH_CANDIDATES, countSearch);
  // An outage looks the same as an empty catalogue. Throwing keeps the last
  // good homepage instead of caching a blank one.
  if (searches.length === 0) throw new Error("No homepage search returned listings");

  const parents = await keepLive(DEFAULT_CATEGORIES, countCategory);
  const categories =
    parents.length >= 3 ? parents : await keepLive(LEAF_CATEGORIES, countCategory);
  const areas = await keepLive(
    AREAS,
    async (area) => (await listBusinessesInArea(area.slug)).length,
  );
  const { items: published } = await listPublishedBusinesses(200);
  const popularItems = await keepLive(POPULAR_ITEMS, (item) => countHref(item.href));
  const services = await keepLive(COMMON_SERVICES, (item) => countHref(item.href));

  return {
    searches: searches.map(({ item, total }) => ({ query: item, total })),
    categories: categories.map(({ item, total }) => ({ ...item, total })),
    areas: areas.map(({ item }) => item),
    popularItems: popularItems.map(({ item, total }) => ({ ...item, total })),
    neighbourhoods: groupByNeighbourhood(published),
    services: services.map(({ item }) => ({ ...item })),
  };
}

const loadCachedHomepageContent = unstable_cache(
  loadHomepageContent,
  ["homepage-content-v9"],
  {
    revalidate: HOMEPAGE_REVALIDATE_SECONDS,
    tags: ["homepage", "published-businesses"],
  },
);

export const getHomepageContent = cache(async (): Promise<HomepageContent> => {
  if (!hasSupabaseConfig()) return EMPTY_CONTENT;
  try {
    return await loadCachedHomepageContent();
  } catch (error) {
    log.warn("homepage_content_unavailable", {
      message: error instanceof Error ? error.message : String(error),
    });
    return EMPTY_CONTENT;
  }
});
