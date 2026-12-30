import { describe, expect, it } from "vitest";
import { describeListing } from "@/lib/business/listing-kind";

describe("describeListing", () => {
  it("turns imported one-liners into a label", () => {
    expect(describeListing("Chinese in Koregaon Park.", "Restaurants")).toEqual({
      kind: "Chinese",
      description: null,
    });
    expect(describeListing("Local fast food in Kothrud, Pune.", "Restaurants")).toEqual({
      kind: "Fast food",
      description: null,
    });
  });

  it("keeps what an owner wrote", () => {
    const text = "Family kitchen in Baner. Open since 1984.";
    expect(describeListing(text, "Restaurants")).toEqual({
      kind: "Restaurants",
      description: text,
    });
    expect(describeListing(null, "Cafés")).toEqual({ kind: "Cafés", description: null });
  });
});
