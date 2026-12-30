"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AreaSelect } from "@/features/geo/area-select";
import { CURRENT_LOCATION_VALUE } from "@/lib/geo/device-location";
import { isDiscoveryAreaSlug } from "@/config/geo-areas";
import { useDiscoveryArea } from "@/lib/geo/use-discovery-area";
import { discoverySearchHref } from "@/lib/search/resolve-search-location";
import { cn } from "@/lib/utils";

type SearchBoxProps = {
  initialQuery?: string;
  initialArea?: string;
  className?: string;
  size?: "hero" | "compact";
  autoFocus?: boolean;
};

export function SearchBox({
  initialQuery = "",
  initialArea = CURRENT_LOCATION_VALUE,
  className,
  size = "hero",
  autoFocus = false,
}: SearchBoxProps) {
  const router = useRouter();
  const { area, setArea, position, locating, placeLabel } = useDiscoveryArea();
  const [query, setQuery] = useState(initialQuery);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialArea && isDiscoveryAreaSlug(initialArea)) {
      setArea(initialArea);
    }
  }, [initialArea, setArea]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      inputRef.current?.focus();
      return;
    }
    startTransition(() => {
      router.push(
        discoverySearchHref({
          query: q,
          dropdownArea: area,
          devicePosition: position,
        }),
      );
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className={cn(
        "bg-card border-input focus-within:border-ring focus-within:ring-ring/25 w-full min-w-0 rounded-2xl border p-1.5 focus-within:ring-3 sm:p-2",
        size === "hero" &&
          "border-transparent shadow-[0_30px_70px_-20px_rgb(0_0_0/0.65)] sm:p-2.5",
        className,
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor="apnapick-search">
          Search for places, dishes, or services
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-2 px-2.5 sm:px-3">
          <Search className="text-sea size-4 shrink-0 sm:size-5" aria-hidden />
          <Input
            ref={inputRef}
            id="apnapick-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Dish, service, or place"
            autoFocus={autoFocus}
            autoComplete="off"
            className={cn(
              "text-foreground h-11 border-0 bg-transparent px-1 text-base shadow-none focus-visible:bg-transparent focus-visible:ring-0 sm:h-12 md:text-lg dark:bg-transparent dark:focus-visible:bg-transparent",
              size === "compact" && "sm:h-11 md:text-base",
            )}
          />
        </div>

        <div className="flex items-center gap-1.5 px-0.5 sm:gap-2 sm:px-0">
          <label className="sr-only" htmlFor="apnapick-location">
            Location
          </label>
          <div className="sm:border-border min-w-0 flex-1 sm:min-w-[11rem] sm:flex-none sm:border-l">
            <AreaSelect
              id="apnapick-location"
              value={area}
              onChange={setArea}
              locating={locating}
              placeLabel={placeLabel}
              className="text-foreground h-11 text-sm sm:border-0 dark:bg-transparent"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={pending}
            aria-label={pending ? "Searching" : "Search"}
            className={cn(
              "size-11 min-h-11 flex-none p-0 sm:min-w-[7.5rem] sm:px-6",
              size === "hero" && "ap-button-gold sm:min-h-13 sm:text-base",
            )}
          >
            <ArrowRight className="size-4 sm:hidden" aria-hidden />
            <span className="hidden sm:inline">{pending ? "Searching…" : "Search"}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
