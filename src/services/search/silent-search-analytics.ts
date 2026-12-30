import type { SearchAnalyticsService } from "@/services/search/search-analytics-service";

/** For checks we run ourselves, so they never show up in customer analytics. */
export const silentSearchAnalytics: Pick<SearchAnalyticsService, "record"> = {
  record: async () => ({ searchEventId: null }),
};
