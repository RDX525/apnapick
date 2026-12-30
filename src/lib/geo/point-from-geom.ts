import type { LatLng } from "@/domain/geo/types";

const WKB_POINT = 1;
const EWKB_SRID_FLAG = 0x20000000;

function valid(lat: number, lng: number): LatLng | null {
  return Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
    ? { lat, lng }
    : null;
}

/**
 * Read a PostGIS point column. PostgREST returns geography as EWKB hex; GeoJSON
 * is accepted too because some database settings return that instead.
 */
export function pointFromGeom(geom: unknown): LatLng | null {
  if (typeof geom === "string") {
    if (!/^(?:[0-9a-f]{2}){21,}$/i.test(geom)) return null;
    const bytes = Uint8Array.from(geom.match(/../g)!, (pair) => parseInt(pair, 16));
    const view = new DataView(bytes.buffer);
    const littleEndian = view.getUint8(0) === 1;
    const type = view.getUint32(1, littleEndian);
    if ((type & 0xff) !== WKB_POINT) return null;
    const start = type & EWKB_SRID_FLAG ? 9 : 5;
    if (view.byteLength < start + 16) return null;
    return valid(
      view.getFloat64(start + 8, littleEndian),
      view.getFloat64(start, littleEndian),
    );
  }
  const coordinates = (geom as { coordinates?: unknown } | null)?.coordinates;
  if (!Array.isArray(coordinates) || coordinates.length < 2) return null;
  return valid(Number(coordinates[1]), Number(coordinates[0]));
}
