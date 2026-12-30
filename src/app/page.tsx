import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SearchBox } from "@/components/search/search-box";
import { SearchQueryLink } from "@/components/search/search-query-link";
import { ScrollLink } from "@/components/navigation/scroll-link";
import { Button } from "@/components/ui/button";
import { NeighbourhoodExplorer } from "@/features/home/neighbourhood-explorer";
import { CoverPhoto } from "@/components/media/cover-photo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getHomepageContent } from "@/services/consumer/homepage-service";
import {
  categoryCover,
  itemCover,
  MEDIA,
  PLACEHOLDER_PHOTO_NOTE,
} from "@/config/visual-media";
import type { HomepageContent } from "@/domain/consumer/types";
import { cn } from "@/lib/utils";

export const revalidate = 120;

export const metadata = buildPageMetadata({
  title: "What are you looking for?",
  description:
    "Search Pune by dish, service, and budget, then WhatsApp, call, or get directions.",
  path: "/",
});

type Tile = { name: string; href: string; image: string; total: number | null };

/** Categories first, then named dishes and jobs that aren't already covered. */
function photoTiles(content: HomepageContent): Tile[] {
  const categories = content.categories.map((category) => ({
    name: category.name,
    href: `/${category.slug}/pune`,
    image: categoryCover(category.slug, category.name),
    total: category.total,
  }));
  const taken = new Set(categories.map((tile) => tile.href));
  const items = content.popularItems
    .filter((item) => !taken.has(item.href))
    .map((item) => ({
      name: item.name,
      href: item.href,
      image: itemCover(item.name),
      total: item.total,
    }));
  return [...categories.slice(0, 3), ...items, ...categories.slice(3)].slice(0, 5);
}

function placeCount(total: number) {
  return total === 1 ? "1 place" : `${total} places`;
}

export default async function HomePage() {
  const content = await getHomepageContent();
  const tiles = photoTiles(content);
  const examples = content.searches.slice(0, 4);

  return (
    <main className="flex-1">
      <section
        className="bg-night relative isolate -mt-[calc(var(--ap-chrome-top)+var(--ap-header-height)+1px)] flex min-h-[min(46rem,100svh)] flex-col justify-end overflow-hidden text-white sm:min-h-[min(54rem,100svh)] lg:justify-center"
        aria-labelledby="home-heading"
      >
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 overflow-hidden lg:left-[26%]">
            <CoverPhoto
              src={MEDIA.misalPav}
              alt=""
              sizes="(max-width: 1023px) 178vh, 74vw"
              quality={85}
              priority
              className="ap-hero-photo object-[60%_50%]"
            />
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-[#061411] via-[#061411]/70 to-transparent lg:bg-linear-to-r lg:from-[#061411] lg:from-27% lg:via-[#061411]/45 lg:via-52% lg:to-transparent" />
          <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-[#061411]/80 to-transparent" />
        </div>
        <div className="mx-auto w-full max-w-[84rem] px-4 pt-72 pb-12 sm:px-6 sm:pb-16 lg:py-40">
          <h1
            id="home-heading"
            className="font-display max-w-[11ch] text-[3.25rem] leading-[0.98] text-balance sm:text-7xl lg:text-[6.5rem]"
          >
            What are you looking for?
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85 sm:mt-7 sm:text-xl">
            Name the dish, the service, or the budget. We’ll show you who has it in Pune.
          </p>
          <SearchBox className="mt-8 max-w-3xl sm:mt-10" />
          {examples.length > 0 ? (
            <p className="mt-4 flex flex-wrap items-center gap-x-5 text-white/85">
              <span>Try</span>
              {examples.map(({ query }) => (
                <SearchQueryLink
                  key={query}
                  query={query}
                  className="hover:decoration-gold inline-flex min-h-11 items-center text-white underline decoration-white/40 underline-offset-[6px] transition-colors"
                >
                  {query}
                </SearchQueryLink>
              ))}
            </p>
          ) : null}
        </div>
      </section>

      <section
        className="mx-auto max-w-[84rem] px-4 pt-16 sm:px-6 sm:pt-24"
        aria-labelledby="popular-choices"
      >
        <h2
          id="popular-choices"
          className="font-display text-ink max-w-[18ch] text-4xl leading-[1.04] text-balance sm:text-6xl"
        >
          Good places, close to home
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-5 lg:auto-rows-[17.5rem] lg:grid-cols-4">
          {tiles.map((tile, index) => (
            <li
              key={tile.href}
              className={
                index === 0
                  ? "col-span-2 h-80 sm:h-96 lg:row-span-2 lg:h-auto"
                  : "h-52 sm:h-64 lg:h-auto"
              }
            >
              <ScrollLink
                href={tile.href}
                className="group ap-photo-shade relative block h-full overflow-hidden rounded-2xl"
              >
                <CoverPhoto
                  src={tile.image}
                  alt=""
                  sizes={
                    index === 0
                      ? "(max-width: 1023px) 100vw, 50vw"
                      : "(max-width: 1023px) 50vw, 25vw"
                  }
                  quality={82}
                  className="transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 z-10 p-4 text-white sm:p-6">
                  <span
                    className={cn(
                      "font-display block leading-tight",
                      index === 0 ? "text-3xl sm:text-5xl" : "text-xl sm:text-2xl",
                    )}
                  >
                    {tile.name}
                  </span>
                  {tile.total ? (
                    <span className="mt-1 block text-sm text-white/85 tabular-nums sm:text-base">
                      {placeCount(tile.total)}
                    </span>
                  ) : null}
                </span>
              </ScrollLink>
            </li>
          ))}
        </ul>
      </section>

      {content.neighbourhoods.length > 0 ? (
        <section
          className="mx-auto max-w-[84rem] px-4 py-20 sm:px-6 sm:py-28"
          aria-labelledby="neighbourhoods"
        >
          <h2
            id="neighbourhoods"
            className="font-display text-ink text-4xl leading-[1.04] sm:text-6xl"
          >
            Places by neighbourhood
          </h2>
          <NeighbourhoodExplorer neighbourhoods={content.neighbourhoods} />
          <div className="border-border mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
            <p className="text-muted-foreground text-sm">{PLACEHOLDER_PHOTO_NOTE}</p>
            <Button asChild size="lg" variant="outline">
              <Link href="/areas/pune">
                See every place in Pune
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </section>
      ) : (
        <div className="h-20 sm:h-28" />
      )}

      {content.services.length > 1 ? (
        <section
          className="mx-auto max-w-[84rem] px-4 pb-20 sm:px-6 sm:pb-24"
          aria-labelledby="common-services"
        >
          <h2 id="common-services" className="font-display text-ink text-3xl sm:text-5xl">
            Help around the house
          </h2>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
            {content.services.map((service) => (
              <li key={service.slug} className="border-border border-b">
                <ScrollLink href={service.href} className="group block py-4">
                  <span className="font-medium underline-offset-4 group-hover:underline">
                    {service.name}
                  </span>
                  <span className="text-muted-foreground mt-0.5 block text-sm">
                    {service.blurb}
                  </span>
                </ScrollLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        className="bg-night relative isolate overflow-hidden text-white"
        aria-labelledby="biz-cta"
      >
        <div className="absolute inset-0 -z-10">
          <CoverPhoto
            src={MEDIA.loginAtmosphere}
            alt=""
            sizes="100vw"
            quality={82}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#061411] via-[#061411]/80 to-[#061411]/45 lg:bg-linear-to-r lg:from-[#061411]/95 lg:via-[#061411]/70 lg:to-[#061411]/10" />
        </div>
        <div className="mx-auto max-w-[84rem] px-4 pt-48 pb-16 sm:px-6 lg:py-40">
          <h2
            id="biz-cta"
            className="font-display max-w-[14ch] text-4xl leading-[1.02] text-balance sm:text-6xl lg:text-7xl"
          >
            Run a business in Pune?
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/85">
            Add your menu or services, your prices, and your hours. When someone nearby
            searches for what you do, they’ll find you.
          </p>
          <Button asChild className="ap-button-gold mt-9" size="lg">
            <Link href="/business/onboarding">List your business</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
