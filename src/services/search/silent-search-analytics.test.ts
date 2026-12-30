import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { SearchService } from "@/services/search/search-service";
import { silentSearchAnalytics } from "@/services/search/silent-search-analytics";

describe("silentSearchAnalytics", () => {
  it("lets a search finish without recording anything", async () => {
    const engine = { retrieve: async () => [] };
    const service = new SearchService(engine as never, silentSearchAnalytics);
    const response = await service.search({ query: "coffee near me" });
    expect(response).toMatchObject({ total: 0, searchEventId: null });
  });
});
