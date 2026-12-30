import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SearchBox } from "@/components/search/search-box";
import { SearchQueryLink } from "@/components/search/search-query-link";
import { ScrollLink } from "@/components/navigation/scroll-link";
import { Button } from "@/components/ui/button";
import { CoverPhoto } from "@/components/media/cover-photo";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getHomepageContent } from "@/services/consumer/homepage-service";
import { categoryCover, itemCover, MEDIA } from "@/config/visual-media";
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
      <section className="ap-brand-panel" aria-labelledby="home-heading">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-32 sm:px-6 sm:pt-20 sm:pb-44 lg:pt-24">
          <h1
            id="home-heading"
            className="font-display max-w-[14ch] text-[2.75rem] leading-[1.02] text-balance sm:text-7xl lg:text-[5.5rem]"
          >
            What are you looking for?
          </h1>
          <p className="text-brand-on/80 mt-5 max-w-lg text-lg leading-relaxed sm:text-xl">
            Name the dish, the service, or the budget. We’ll show you who has it in Pune.
          </p>
          <SearchBox className="mt-8 max-w-4xl sm:mt-10" />
          {examples.length > 0 ? (
            <p className="text-brand-on/80 mt-3 flex flex-wrap items-center gap-x-5">
              <span>Try</span>
              {examples.map(({ query }) => (
                <SearchQueryLink
                  key={query}
                  query={query}
                  className="text-brand-on decoration-brand-on/40 hover:decoration-brand-on inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {query}
                </SearchQueryLink>
              ))}
            </p>
          ) : null}
        </div>
      </section>

      <section
        className={cn(
          "relative mx-auto -mt-20 max-w-7xl sm:-mt-28 sm:px-6",
          content.neighbourhoods.length === 0 && "pb-16 sm:pb-24",
        )}
        aria-label="Popular choices"
      >
        <ul className="ap-snap-row px-4 sm:px-0 md:grid-cols-6">
          {tiles.map((tile, index) => (
            <li
              key={tile.href}
              className={cn(
                "w-[68vw] shrink-0 snap-start sm:w-[42vw] md:w-auto",
                index < 2 ? "md:col-span-3" : "md:col-span-2",
              )}
            >
              <ScrollLink href={tile.href} className="group block">
                <span className="relative block h-64 overflow-hidden rounded-xl sm:h-80">
                  <CoverPhoto
                    src={tile.image}
                    alt=""
                    sizes="(max-width: 767px) 70vw, (max-width: 1023px) 50vw, 34vw"
                    quality={80}
                    priority={index === 0}
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="font-display text-ink text-xl underline-offset-4 group-hover:underline">
                    {tile.name}
                  </span>
                  {tile.total ? (
                    <span className="text-muted-foreground shrink-0 text-sm tabular-nums">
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
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24"
          aria-labelledby="neighbourhoods"
        >
          <h2 id="neighbourhoods" className="font-display text-ink text-3xl sm:text-5xl">
            Places by neighbourhood
          </h2>
          <div className="mt-8 grid gap-x-10 gap-y-12 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
            {content.neighbourhoods.map((area) => {
              const search = content.searches.find(({ query }) =>
                query.toLowerCase().endsWith(` in ${area.name.toLowerCase()}`),
              );
              const page = content.areas.find(
                ({ name }) => name.toLowerCase() === area.name.toLowerCase(),
              );
              return (
                <div key={area.name}>
                  <h3 className="border-foreground flex items-baseline justify-between gap-3 border-b-2 pb-3">
                    <span className="font-display text-ink text-xl">{area.name}</span>
                    <span className="text-muted-foreground text-sm tabular-nums">
                      {area.total}
                    </span>
                  </h3>
                  <ul>
                    {area.places.map((place) => (
                      <li key={place.slug} className="border-border border-b">
                        <Link
                          href={`/b/${place.slug}`}
                          className="group flex min-h-12 items-center justify-between gap-3 py-2"
                        >
                          <span className="min-w-0 truncate font-medium underline-offset-4 group-hover:underline">
                            {place.name}
                          </span>
                          {place.kind ? (
                            <span className="text-muted-foreground max-w-[45%] shrink-0 truncate text-sm">
                              {place.kind}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {page || search ? (
                    <Link
                      href={
                        page
                          ? `/areas/${page.slug}`
                          : `/search?q=${encodeURIComponent(search!.query)}`
                      }
                      className="text-sea mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                    >
                      {page ? `See all in ${area.name}` : search!.query}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {content.services.length > 1 ? (
        <section
          className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24"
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

      <section className="bg-secondary" aria-labelledby="biz-cta">
        <div className="grid lg:grid-cols-2">
          <div className="w-full px-4 py-14 sm:px-6 sm:py-20 lg:ml-auto lg:max-w-[40rem] lg:py-28 lg:pr-16">
            <h2
              id="biz-cta"
              className="font-display text-ink max-w-[16ch] text-3xl text-balance sm:text-5xl"
            >
              Run a business in Pune?
            </h2>
            <p className="text-muted-foreground mt-5 max-w-md text-lg leading-relaxed">
              Add your menu or services, your prices, and your hours. When someone nearby
              searches for what you do, they’ll find you.
            </p>
            <Button asChild className="mt-8" size="lg">
              <Link href="/business/onboarding">List your business</Link>
            </Button>
          </div>
          <div className="relative min-h-72 lg:min-h-full">
            <CoverPhoto
              src={MEDIA.barberCut}
              alt=""
              sizes="(max-width: 1023px) 100vw, 50vw"
              quality={80}
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
