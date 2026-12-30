import { PhotoBanner } from "@/components/layout/photo-banner";
import { MEDIA, PLACEHOLDER_PHOTO_NOTE } from "@/config/visual-media";
import Link from "next/link";
import { BackLink } from "@/components/navigation/back-link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { notFound } from "next/navigation";
import { BusinessResultCard } from "@/components/search/business-result-card";
import { EmptyState } from "@/components/states/empty-state";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  breadcrumbListJsonLd,
  jsonLdScript,
  organizationJsonLd,
  itemListJsonLd,
} from "@/lib/seo/json-ld";
import { DEFAULT_AREAS, DEFAULT_CATEGORIES } from "@/config/consumer-content";
import { titleCaseSlug } from "@/config/seo-taxonomy";
import { seoPageMeetsDensity } from "@/config/seo-density";
import { PUNE_AREAS } from "@/domain/catalog/lexicon";
import { listBusinessesInArea } from "@/repositories/consumer/business-repository";
import { resolveSeoHub } from "@/services/seo/hub-service";
import type { SeoHubPage } from "@/domain/seo/types";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 120;

export function generateStaticParams() {
  return [{ slug: "pune" }, ...DEFAULT_AREAS.map(({ slug }) => ({ slug }))];
}

function isLiveAreaPageSlug(slug: string) {
  return slug === "pune" || DEFAULT_AREAS.some((area) => area.slug === slug);
}

export async function generateMetadata({ params }: Props) {
  const { slug: raw } = await params;
  const slug = raw.toLowerCase();
  if (!isLiveAreaPageSlug(slug)) notFound();
  const label = PUNE_AREAS[slug]?.label ?? titleCaseSlug(slug);
  const businesses = await listBusinessesInArea(slug);
  const indexable = seoPageMeetsDensity("area", businesses.length);

  return buildPageMetadata({
    title: `${label} · Local discovery`,
    description: `Explore businesses and popular searches in ${label} on ApnaPick.`,
    path: `/areas/${slug}`,
    noIndex: !indexable,
    follow: true,
  });
}

export default async function AreaPage({ params }: Props) {
  const { slug: raw } = await params;
  const slug = raw.toLowerCase();
  if (!isLiveAreaPageSlug(slug)) notFound();
  const known = DEFAULT_AREAS.find((a) => a.slug === slug);
  const label = PUNE_AREAS[slug]?.label ?? known?.name ?? titleCaseSlug(slug);

  const businesses = (await listBusinessesInArea(slug)).slice(0, 100);

  // Only link to categories that have something to show here.
  const hubs = await Promise.all(
    DEFAULT_CATEGORIES.map((category) =>
      resolveSeoHub({ categorySlug: category.slug, areaSlug: slug }),
    ),
  );
  const categories = DEFAULT_CATEGORIES.filter(
    (_, index) => (hubs[index]?.businessCount ?? 0) > 0,
  );

  const indexable = seoPageMeetsDensity("area", businesses.length);

  const hubStub: SeoHubPage = {
    path: `/areas/${slug}`,
    canonicalPath: `/areas/${slug}`,
    pageType: "area",
    categorySlug: "",
    categoryName: "",
    areaSlug: slug,
    areaName: label,
    facetSlug: null,
    facetName: null,
    itemSlug: null,
    itemName: null,
    title: `Explore ${label}`,
    description: "",
    h1: "",
    intro: "",
    indexable,
    noIndexReason: indexable ? null : "insufficient_density",
    businessCount: businesses.length,
    itemCount: 0,
    businesses,
    catalogItems: [],
    breadcrumbs:
      slug === "pune"
        ? [
            { name: "Home", path: "/" },
            { name: label, path: `/areas/${slug}` },
          ]
        : [
            { name: "Home", path: "/" },
            { name: "Areas", path: "/areas/pune" },
            { name: label, path: `/areas/${slug}` },
          ],
    relatedLinks: [],
    schemaKind: "mixed",
  };

  const structured = [
    organizationJsonLd(),
    breadcrumbListJsonLd(hubStub.breadcrumbs),
    ...(businesses.length
      ? [itemListJsonLd(hubStub, { name: `Businesses in ${label}` })]
      : []),
  ];

  return (
    <main className="mx-auto w-full max-w-[84rem] flex-1 px-4 py-6 pb-20 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(structured)}
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <BackLink href={slug === "pune" ? "/" : "/areas/pune"} />
        <Breadcrumbs items={hubStub.breadcrumbs} />
      </div>

      <PhotoBanner src={MEDIA.puneCity} title={`Explore ${label}`}>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/85">
          {indexable
            ? `Discover places around ${label} by category or search.`
            : `Explore nearby searches while more local businesses complete their profiles.`}
        </p>
      </PhotoBanner>

      <div className="mt-6 flex flex-wrap gap-2.5">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/${c.slug}/${slug}`}
            className="bg-secondary hover:bg-foreground/10 inline-flex min-h-11 items-center rounded-xl px-4 font-medium transition-colors"
          >
            {c.name}
          </Link>
        ))}
      </div>

      <section className="mt-10" aria-labelledby="area-listings">
        <h2 id="area-listings" className="font-display text-ink text-4xl">
          Local businesses
        </h2>
        <div
          className={
            businesses.length > 0
              ? "mt-7 grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4"
              : "mt-6"
          }
        >
          {businesses.length === 0 ? (
            <EmptyState
              title={`No published listings in ${label} yet`}
              description="Try searching nearby while local businesses add their details."
              actionLabel="Search this area"
              actionHref={`/search?q=${encodeURIComponent(`best restaurants in ${label}`)}`}
            />
          ) : (
            businesses.map((b, index) => (
              <BusinessResultCard
                key={b.id}
                business={b}
                position={index}
                layout="tile"
              />
            ))
          )}
        </div>
        {businesses.length > 0 ? (
          <p className="text-muted-foreground mt-12 text-sm">{PLACEHOLDER_PHOTO_NOTE}</p>
        ) : null}
      </section>
    </main>
  );
}
