import { describe, expect, it } from "vitest";
import { groupByNeighbourhood, keepLive } from "@/services/consumer/homepage-content";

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

describe("groupByNeighbourhood", () => {
  const place = (name: string, suburb: string | null, slug = name) => ({
    name,
    slug,
    suburb,
    description: null,
    categoryLabel: "Cafés",
    coverImageUrl: null,
  });

  it("puts the busiest neighbourhood first and counts every place", () => {
    const groups = groupByNeighbourhood([
      place("A", "Baner"),
      place("B", "Kothrud"),
      place("C", "Kothrud"),
      place("D", null),
    ]);
    expect(groups.map(({ name, total }) => [name, total])).toEqual([
      ["Kothrud", 2],
      ["Baner", 1],
    ]);
  });

  it("lists a chain once but still counts each branch", () => {
    const [group] = groupByNeighbourhood([
      place("Domino's", "Baner", "dominos-1"),
      place("Domino's", "Baner", "dominos-2"),
    ]);
    expect(group).toMatchObject({ total: 2, places: [{ slug: "dominos-1" }] });
  });
});
