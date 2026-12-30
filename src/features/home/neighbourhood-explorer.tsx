"use client";

import Link from "next/link";
import { useState } from "react";
import { ListingPhoto } from "@/components/media/listing-photo";
import type { HomepageContent } from "@/domain/consumer/types";
import { cn } from "@/lib/utils";

/** Pick a neighbourhood, see its places. Every group stays in the page for search engines. */
export function NeighbourhoodExplorer({
  neighbourhoods,
}: {
  neighbourhoods: HomepageContent["neighbourhoods"];
}) {
  const [selected, setSelected] = useState(0);

  return (
    <>
      <div
        className="-mx-4 mt-8 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 sm:mx-0 sm:mt-10 sm:px-0 [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Neighbourhood"
      >
        {neighbourhoods.map((area, index) => (
          <button
            key={area.name}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className={cn(
              "focus-visible:ring-ring inline-flex min-h-12 shrink-0 items-center gap-2.5 rounded-xl px-5 font-medium transition-colors outline-none focus-visible:ring-2",
              index === selected
                ? "bg-night dark:bg-gold dark:text-gold-ink text-white"
                : "bg-secondary text-foreground hover:bg-foreground/10",
            )}
          >
            {area.name}
            <span className="text-sm tabular-nums opacity-75">{area.total}</span>
          </button>
        ))}
      </div>
      {neighbourhoods.map((area, index) => (
        <ul
          key={area.name}
          hidden={index !== selected}
          aria-label={`Places in ${area.name}`}
          className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 [&[hidden]]:hidden"
        >
          {area.places.map((place, position) => (
            <li key={place.slug}>
              <Link href={`/b/${place.slug}`} className="group block">
                <span className="bg-secondary relative block aspect-[4/3] overflow-hidden rounded-2xl">
                  <ListingPhoto
                    position={position}
                    kind={place.kind}
                    photoUrl={place.photoUrl}
                    sizes="(max-width: 1023px) 50vw, 25vw"
                    className="transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </span>
                <span className="font-display text-ink mt-3.5 block text-lg leading-snug underline-offset-4 group-hover:underline sm:text-xl">
                  {place.name}
                </span>
                {place.kind ? (
                  <span className="text-muted-foreground mt-0.5 block text-sm sm:text-base">
                    {place.kind}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      ))}
    </>
  );
}
