import { describe, expect, it } from "vitest";
import { galleryCount, keepLive } from "@/services/consumer/homepage-content";

describe("keepLive", () => {
  it("drops searches without listings and keeps the order", async () => {
    const totals: Record<string, number> = { biryani: 0, cafes: 16, thali: 2 };
    const live = await keepLive(
      ["biryani", "cafes", "thali"],
      async (query) => totals[query] ?? 0,
      2,
    );
    expect(live).toEqual([
      { item: "cafes", total: 16 },
      { item: "thali", total: 2 },
    ]);
  });
});

describe("galleryCount", () => {
  it("only allows layouts that fill the grid", () => {
    expect([2, 3, 5, 6, 7, 9].map(galleryCount)).toEqual([0, 3, 3, 6, 7, 7]);
  });
});
