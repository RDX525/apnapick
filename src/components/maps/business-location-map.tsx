"use client";

import { DiscoveryMapPanel } from "@/components/maps/discovery-map-panel";
import type { LatLng } from "@/domain/geo/types";

/** One pin on a real street map. */
export function BusinessLocationMap({
  id,
  name,
  position,
}: {
  id: string;
  name: string;
  position: LatLng;
}) {
  return (
    <div className="border-border relative isolate overflow-hidden rounded-xl border">
      <DiscoveryMapPanel
        center={position}
        markers={[{ id, position, label: name }]}
        mapsEnabled
        className="aspect-[4/3] min-h-[260px]"
      />
    </div>
  );
}
