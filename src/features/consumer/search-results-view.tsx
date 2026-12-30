"use client";

import { PLACEHOLDER_PHOTO_NOTE } from "@/config/visual-media";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Filter, Map as MapIcon, List, Navigation } from "lucide-react";
import { BusinessResultCard } from "@/components/search/business-result-card";
import { SponsoredResultCard } from "@/components/search/sponsored-result-card";
import { ShareResultsButton } from "@/components/search/share-results-button";
import { SearchBox } from "@/components/search/search-box";
import { BackLink } from "@/components/navigation/back-link";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DiscoveryMapPanel } from "@/components/maps/discovery-map-panel";
import { LocationControl } from "@/features/geo/location-control";
import type { SearchFilters, SearchResponse, SearchSort } from "@/domain/search/types";
import type { DiscoveryLocation, MapMarker } from "@/domain/geo/types";
import { cn } from "@/lib/utils";
import { DEFAULT_CATEGORIES } from "@/config/consumer-content";
import { isDiscoveryAreaSlug } from "@/config/geo-areas";
import { CURRENT_LOCATION_VALUE } from "@/lib/geo/device-location";
import { buildSearchHref } from "@/lib/search/search-url";
import { mapsDirectionsUrl } from "@/lib/geo/directions";
import { formatInrFromCents } from "@/lib/money/inr";

type CoordMap = Record<string, { lat: number; lng: number; suburb: string | null }>;

type Props = {
  query: string;
  area?: string;
  sort: SearchSort;
  response: SearchResponse;
  openNowOnly?: boolean;
  mapsEnabled?: boolean;
  initialCoords?: CoordMap;
  initialLocation: DiscoveryLocation;
  filters?: SearchFilters;
};

export function SearchResultsView({
  query,
  area,
  sort,
  response,
  openNowOnly = false,
  mapsEnabled = false,
  initialCoords = {},
  initialLocation,
  filters,
}: Props) {
  const router = useRouter();
  const [navigating, startNavigation] = useTransition();
  const [mobileMap, setMobileMap] = useState(false);
  const [desktopMap, setDesktopMap] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fetchedCoords, setFetchedCoords] = useState<CoordMap>({});
  const [location, setLocation] = useState(initialLocation);
  const hoverSelectTimer = useRef<number | null>(null);
  const requestedCoordinateIds = useRef(new Set<string>());
  const pendingRevealResult = useRef<string | null>(null);
  const coordsRef = useRef<CoordMap>(initialCoords);
  const results = response.results;
  const coords = useMemo(
    () => ({ ...initialCoords, ...fetchedCoords }),
    [fetchedCoords, initialCoords],
  );
  const activeSelectedId =
    selectedId && results.some((result) => result.businessId === selectedId)
      ? selectedId
      : null;

  useEffect(() => {
    coordsRef.current = coords;
  }, [coords]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktopMap(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!desktopMap && !mobileMap) return;
    const missing = results
      .map((r) => r.businessId)
      .filter((id) => !coordsRef.current[id] && !requestedCoordinateIds.current.has(id));
    if (missing.length === 0) return;
    missing.forEach((id) => requestedCoordinateIds.current.add(id));
    const controller = new AbortController();
    void fetch(`/api/geo/coordinates?ids=${missing.join(",")}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((json: { data?: { coordinates?: CoordMap } }) => {
        if (!json.data?.coordinates) return;
        setFetchedCoords((prev) => ({ ...prev, ...json.data!.coordinates }));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          missing.forEach((id) => requestedCoordinateIds.current.delete(id));
          return;
        }
        /* list still works without coords */
      });
    return () => controller.abort();
  }, [results, desktopMap, mobileMap]);

  const markers: MapMarker[] = useMemo(() => {
    const out: MapMarker[] = [];
    for (const r of results) {
      const c = coords[r.businessId];
      if (!c) continue;
      out.push({
        id: r.businessId,
        position: { lat: c.lat, lng: c.lng },
        label: r.name,
        subtitle: r.suburb ?? null,
        href: `/b/${r.slug}`,
      });
    }
    return out;
  }, [results, coords]);

  const selectBusiness = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  const handleMapSelect = useCallback(
    (id: string) => {
      selectBusiness(id);
      pendingRevealResult.current = id;
      setMobileMap(false);
    },
    [selectBusiness],
  );

  const selectBusinessSoon = useCallback((id: string) => {
    if (hoverSelectTimer.current != null) {
      window.clearTimeout(hoverSelectTimer.current);
    }
    hoverSelectTimer.current = window.setTimeout(() => {
      setSelectedId(id);
      hoverSelectTimer.current = null;
    }, 140);
  }, []);

  useEffect(
    () => () => {
      if (hoverSelectTimer.current != null) {
        window.clearTimeout(hoverSelectTimer.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (mobileMap || !pendingRevealResult.current) return;
    const id = pendingRevealResult.current;
    const frame = requestAnimationFrame(() => {
      const result = document.getElementById(`result-${id}`);
      result?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      result?.focus({ preventScroll: true });
      pendingRevealResult.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [mobileMap]);

  const activeDirectionsUrl = useMemo(() => {
    if (!activeSelectedId) return null;
    const destination = coords[activeSelectedId];
    const result = results.find((item) => item.businessId === activeSelectedId);
    if (!destination || !result) return null;
    return mapsDirectionsUrl({
      destination,
      destinationLabel: result.name,
      origin: location.position,
    });
  }, [activeSelectedId, coords, location.position, results]);

  const sortLinks = [
    ["recommended", "Recommended"],
    ["distance", "Distance"],
    ["rating", "Rating"],
    ["reviews", "Most reviewed"],
  ] as const;

  // Always offer the distance in use, whatever default the server is set to.
  const distanceM = filters?.distanceM ?? 12000;
  const distanceOptions = [...new Set([2000, 5000, 12000, 25000, 50000, distanceM])].sort(
    (a, b) => a - b,
  );

  function hrefFor(next: Record<string, string | null | undefined>) {
    return buildSearchHref({
      query,
      area,
      sort,
      openNow: openNowOnly,
      filters,
      location,
      overrides: next,
    });
  }

  function navigate(next: Record<string, string | null | undefined>) {
    startNavigation(() =>
      router.push(hrefFor({ ...next, page: "1" }), { scroll: false }),
    );
  }

  function changeLocation(next: DiscoveryLocation) {
    setLocation(next);
    const unchanged =
      next.position.lat === location.position.lat &&
      next.position.lng === location.position.lng &&
      next.areaSlug === location.areaSlug;
    if (unchanged) return;
    startNavigation(() => {
      router.replace(
        hrefFor({
          lat: String(next.position.lat),
          lng: String(next.position.lng),
          area: next.areaSlug ?? null,
          page: "1",
        }),
        { scroll: false },
      );
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-[84rem] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
      <BackLink href="/" />
      <SearchBox
        initialQuery={query}
        initialArea={area && isDiscoveryAreaSlug(area) ? area : CURRENT_LOCATION_VALUE}
        size="compact"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-ink text-3xl text-pretty sm:text-4xl">
            {response.query.itemTerms[0]
              ? `Best matches for “${response.query.itemTerms[0]}”`
              : response.query.serviceTerms[0]
                ? `Best matches for “${response.query.serviceTerms[0]}”`
                : `Results for “${query}”`}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {response.total === 0
              ? "No matches"
              : `Showing ${(response.page - 1) * response.pageSize + 1}–${Math.min(
                  response.page * response.pageSize,
                  response.total,
                )} of ${response.total}`}{" "}
            near {response.query.location.label ?? location.label}
            {response.query.maxPriceCents != null
              ? ` · under ${formatInrFromCents(response.query.maxPriceCents)}`
              : ""}
            {response.query.openNow ? " · open now" : ""}
          </p>
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <ShareResultsButton
            query={query}
            item={response.query.itemTerms[0] ?? response.query.serviceTerms[0] ?? null}
            place={response.query.location.label ?? location.label ?? "Pune"}
            results={results}
            searchEventId={response.searchEventId}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11 shrink-0 lg:hidden"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
          >
            <Filter className="size-4" aria-hidden />
            Filters
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11 shrink-0 lg:hidden"
            onClick={() => setMobileMap((v) => !v)}
            aria-pressed={mobileMap}
          >
            {mobileMap ? (
              <>
                <List className="size-4" aria-hidden />
                List
              </>
            ) : (
              <>
                <MapIcon className="size-4" aria-hidden />
                Map
              </>
            )}
          </Button>
          {sortLinks.map(([value, label]) => (
            <Link
              key={value}
              href={hrefFor({ sort: value, page: "1" })}
              scroll={false}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center px-2 text-sm",
                sort === value ||
                  (value === "recommended" && (sort === "relevance" || !sort))
                  ? "text-foreground font-semibold underline decoration-2 underline-offset-8"
                  : "text-muted-foreground hover:text-foreground",
              )}
              aria-current={
                sort === value ||
                (value === "recommended" && (sort === "relevance" || !sort))
                  ? "true"
                  : undefined
              }
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)_minmax(300px,34%)] lg:gap-7">
        <aside
          className={cn("h-fit space-y-4", filtersOpen ? "block" : "hidden lg:block")}
          aria-label="Filters"
        >
          <LocationControl value={location} onChange={changeLocation} />
          <div className="ap-surface space-y-4 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">Filters</p>
              <Link
                href={hrefFor({
                  open_now: null,
                  radius_m: null,
                  min_rating: null,
                  price: null,
                  verified: null,
                  has_offers: null,
                  category: null,
                  page: "1",
                })}
                scroll={false}
                className="text-sea text-xs font-medium hover:underline"
              >
                Clear all
              </Link>
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs">Availability</Label>
              <Link
                href={hrefFor({
                  open_now: openNowOnly ? null : "1",
                  page: "1",
                })}
                scroll={false}
                className={cn(
                  "flex min-h-10 items-center rounded-xl px-3 text-sm",
                  openNowOnly ? "bg-primary text-primary-foreground" : "bg-secondary",
                )}
              >
                Open now
              </Link>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-filter" className="text-muted-foreground text-xs">
                Category
              </Label>
              <Select
                value={filters?.categorySlugs?.[0] ?? ""}
                onValueChange={(value) => navigate({ category: value || null })}
              >
                <SelectTrigger id="category-filter" className="w-full">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  {DEFAULT_CATEGORIES.map((category) => (
                    <SelectItem key={category.slug} value={category.slug}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="distance-filter" className="text-muted-foreground text-xs">
                Distance
              </Label>
              <Select
                value={String(distanceM)}
                onValueChange={(value) => navigate({ radius_m: value })}
              >
                <SelectTrigger id="distance-filter" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {distanceOptions.map((metres) => (
                    <SelectItem key={metres} value={String(metres)}>
                      {metres === 50000 ? "Any distance" : `Within ${metres / 1000} km`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rating-filter" className="text-muted-foreground text-xs">
                Minimum rating
              </Label>
              <Select
                value={filters?.minRating ? String(filters.minRating) : "any"}
                onValueChange={(value) =>
                  navigate({ min_rating: value === "any" ? null : value })
                }
              >
                <SelectTrigger id="rating-filter" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any rating</SelectItem>
                  <SelectItem value="4">4.0 and above</SelectItem>
                  <SelectItem value="4.5">4.5 and above</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="price-filter" className="text-muted-foreground text-xs">
                Price
              </Label>
              <Select
                value={filters?.priceLevels?.join(",") ?? "any"}
                onValueChange={(value) =>
                  navigate({ price: value === "any" ? null : value })
                }
              >
                <SelectTrigger id="price-filter" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any price</SelectItem>
                  <SelectItem value="1,2">Budget</SelectItem>
                  <SelectItem value="2,3">Moderate</SelectItem>
                  <SelectItem value="3,4">Premium</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Link
                href={hrefFor({
                  verified: filters?.verifiedOnly ? null : "1",
                  page: "1",
                })}
                scroll={false}
                className={cn(
                  "flex min-h-10 items-center rounded-xl px-3 text-sm",
                  filters?.verifiedOnly
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary",
                )}
              >
                Verified businesses
              </Link>
              <Link
                href={hrefFor({
                  has_offers: filters?.hasOffers ? null : "1",
                  page: "1",
                })}
                scroll={false}
                className={cn(
                  "flex min-h-10 items-center rounded-xl px-3 text-sm",
                  filters?.hasOffers
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary",
                )}
              >
                Active offers
              </Link>
            </div>
            {activeSelectedId && activeDirectionsUrl ? (
              <Button asChild className="min-h-10 w-full" size="sm">
                <a href={activeDirectionsUrl} target="_blank" rel="noopener noreferrer">
                  <Navigation className="size-4" aria-hidden />
                  Directions
                </a>
              </Button>
            ) : null}
          </div>
        </aside>

        <section
          className={cn("space-y-3 sm:space-y-4", mobileMap && "hidden lg:block")}
          aria-label="Search results"
          aria-busy={navigating}
        >
          {response.sponsored && response.sponsored.length > 0 ? (
            <div
              className="border-accent/30 bg-accent/8 space-y-3 rounded-2xl border border-dashed p-3 sm:p-4"
              aria-label="Sponsored results"
            >
              <p className="text-accent text-xs font-medium">Sponsored</p>
              {response.sponsored.map((item) => (
                <SponsoredResultCard key={item.placementId} result={item} />
              ))}
            </div>
          ) : null}

          {results.length === 0 ? (
            <EmptyState
              title="No matches yet"
              description="Try a broader query, a larger distance, or fewer filters."
              actionLabel="Back to home"
              actionHref="/"
            />
          ) : (
            results.map((result, index) => (
              <div
                key={result.businessId}
                id={`result-${result.businessId}`}
                tabIndex={-1}
                className={cn("scroll-mt-24 rounded-2xl outline-none")}
                onMouseEnter={() => selectBusinessSoon(result.businessId)}
                onFocus={() => selectBusiness(result.businessId)}
              >
                <BusinessResultCard
                  result={result}
                  priority={index === 0}
                  number={index + 1}
                  selected={activeSelectedId === result.businessId}
                  searchEventId={response.searchEventId}
                  queryNormalized={response.query.normalized}
                />
              </div>
            ))
          )}
          {response.total > response.pageSize ? (
            <Pagination
              page={response.page}
              pageSize={response.pageSize}
              total={response.total}
              hrefForPage={(page) => hrefFor({ page: String(page) })}
              className="pt-3"
            />
          ) : null}
          {results.length > 0 ? (
            <p className="text-muted-foreground pt-2 text-sm">{PLACEHOLDER_PHOTO_NOTE}</p>
          ) : null}
        </section>

        <aside
          className={cn(
            "border-border relative isolate h-fit overflow-hidden rounded-xl border [contain:layout_paint]",
            mobileMap ? "block" : "hidden lg:block",
            "lg:sticky lg:top-[var(--ap-header-offset)]",
          )}
          aria-label="Map"
        >
          {desktopMap || mobileMap ? (
            <DiscoveryMapPanel
              center={location.position}
              userPosition={
                location.source === "device" || location.source === "search"
                  ? location.position
                  : null
              }
              markers={markers}
              selectedId={activeSelectedId}
              mapsEnabled={mapsEnabled}
              onSelect={handleMapSelect}
            />
          ) : (
            <div className="ap-map-canvas ap-map-premium text-muted-foreground flex aspect-[4/5] min-h-[320px] items-center justify-center text-sm">
              Loading map…
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
