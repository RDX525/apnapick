import { describe, expect, it } from "vitest";
import { pointFromGeom } from "@/lib/geo/point-from-geom";

describe("pointFromGeom", () => {
  it("reads the EWKB hex the database returns", () => {
    const point = pointFromGeom("0101000020E6100000470B8629007A5240F126648CB48B3240");
    expect(point?.lat).toBeCloseTo(18.5457, 3);
    expect(point?.lng).toBeCloseTo(73.9063, 3);
  });

  it("reads GeoJSON", () => {
    expect(pointFromGeom({ type: "Point", coordinates: [73.9, 18.5] })).toEqual({
      lat: 18.5,
      lng: 73.9,
    });
  });

  it("returns null for anything else", () => {
    for (const bad of [
      null,
      undefined,
      "",
      "0101",
      "POINT(1 2)",
      {},
      { coordinates: [1] },
    ]) {
      expect(pointFromGeom(bad)).toBeNull();
    }
  });
});
