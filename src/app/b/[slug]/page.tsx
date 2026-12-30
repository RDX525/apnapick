import { notFound } from "next/navigation";
import { Globe, MapPin, Navigation, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClaimedBadge, VerifiedBadge } from "@/components/trust/verified-badge";
import { RatingStars } from "@/components/trust/rating-summary";
import { BusinessReviewsSection } from "@/features/reviews/business-reviews-section";
import { BusinessOwnerPanel } from "@/features/consumer/business-owner-panel";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  breadcrumbListJsonLd,
  jsonLdScript,
  localBusinessJsonLd,
  organizationJsonLd,
  productJsonLd,
  serviceJsonLd,
} from "@/lib/seo/json-ld";
import { getBusinessBySlug } from "@/repositories/consumer/business-repository";
import type { PublicReview } from "@/domain/reviews/types";
import { aggregateRatings, emptyDistribution } from "@/services/reviews/aggregation";
import { BusinessImage } from "@/components/media/business-image";
import { BusinessLocationMap } from "@/components/maps/business-location-map";
import { BackLink } from "@/components/navigation/back-link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { describeListing } from "@/lib/business/listing-kind";
import { cn } from "@/lib/utils";
import { isDiscoveryAreaSlug } from "@/config/geo-areas";
import type { SeoBreadcrumb } from "@/domain/seo/types";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 120;

const DAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) {
    return buildPageMetadata({
      title: "Business not found",
      description: "This listing is unavailable.",
      path: `/b/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: business.name,
    description: business.description ?? `${business.name} on ApnaPick`,
    path: `/b/${business.slug}`,
    imageUrl: business.photos[0]?.url,
  });
}

/** Only areas that have a hub page can be linked as a breadcrumb. */
function hubAreaSlug(label: string | null) {
  if (!label) return null;
  const slug = label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return isDiscoveryAreaSlug(slug) ? slug : null;
}

function formatPrice(cents: number | null) {
  if (cents == null) return null;
  return `₹${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

export default async function BusinessProfilePage({ params }: Props) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);

  if (!business) {
    notFound();
  }

  const ratingSummary =
    business.reviews.length > 0
      ? aggregateRatings(business.reviews.map((r) => r.rating))
      : {
          average: business.avgRating,
          count: business.reviewCount,
          distribution: emptyDistribution(),
        };

  const initialReviews: PublicReview[] = business.reviews.map((r) => ({
    id: r.id,
    businessId: business.id,
    userId: r.userId,
    rating: r.rating,
    title: r.title,
    body: r.body,
    status: "PUBLISHED",
    authorName: r.authorName,
    createdAt: r.createdAt,
    updatedAt: r.createdAt,
    replyBody: r.replyBody,
    repliedAt: r.repliedAt,
    isOwn: false,
  }));

  const areaLabel = business.suburb ?? business.city;
  const categorySlug = business.categorySlugs?.[0] ?? null;
  const areaSlug = hubAreaSlug(areaLabel);

  const breadcrumbs: SeoBreadcrumb[] = [{ name: "Home", path: "/" }];
  if (categorySlug && business.categoryLabel) {
    breadcrumbs.push({ name: business.categoryLabel, path: `/${categorySlug}` });
    if (areaSlug && areaLabel) {
      breadcrumbs.push({ name: areaLabel, path: `/${categorySlug}/${areaSlug}` });
    }
  }
  breadcrumbs.push({ name: business.name, path: `/b/${business.slug}` });
  const parentPath = breadcrumbs[breadcrumbs.length - 2]!.path;

  const jsonLd = [
    organizationJsonLd(),
    localBusinessJsonLd(business),
    breadcrumbListJsonLd(breadcrumbs),
    ...business.products.slice(0, 5).map((p) =>
      productJsonLd({
        name: p.name,
        description: p.description,
        businessName: business.name,
        businessPath: `/b/${business.slug}`,
        priceCents: p.priceCents,
      }),
    ),
    ...business.services.slice(0, 5).map((s) =>
      serviceJsonLd({
        name: s.name,
        description: s.description,
        providerName: business.name,
        providerPath: `/b/${business.slug}`,
        areaName: business.suburb ?? business.city,
      }),
    ),
  ];

  const mapsQuery = encodeURIComponent(
    [business.name, business.addressLine1, business.suburb, business.city, "Pune"]
      .filter(Boolean)
      .join(", "),
  );
  const todayName = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;
  const { kind, description } = describeListing(
    business.description,
    business.categoryLabel,
  );
  const address = [
    business.addressLine1,
    business.suburb,
    business.city,
    business.postcode,
  ]
    .filter(Boolean)
    .join(", ");
  const website = business.website ? (
    <Button asChild size="lg" variant="outline">
      <a href={business.website} target="_blank" rel="noopener noreferrer">
        <Globe className="size-4" aria-hidden />
        Website
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </Button>
  ) : null;
  const hasProducts = business.products.length > 0;
  const hasServices = business.services.length > 0;
  const hasMenu = business.menu.length > 0;
  const hasOffers = business.offers.length > 0;
  const sections = [
    hasProducts ? ["products-heading", "Products"] : null,
    hasServices ? ["services-heading", "Services"] : null,
    hasMenu ? ["menu-heading", "Menu"] : null,
    hasOffers ? ["offers-heading", "Offers"] : null,
    business.hours.length > 0 ? ["hours-heading", "Hours"] : null,
  ].filter((section): section is [string, string] => section != null);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-28 sm:px-6 lg:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />

      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-1">
        <BackLink href={parentPath} />
        <Breadcrumbs items={breadcrumbs} />
      </div>

      {business.photos.length > 0 ? (
        <div className="mb-8 flex snap-x snap-mandatory gap-2 overflow-x-auto sm:grid sm:auto-cols-fr sm:grid-flow-col sm:overflow-hidden sm:rounded-xl">
          {business.photos.slice(0, 3).map((photo, index) => (
            <div
              key={photo.id}
              className={cn(
                "bg-secondary relative h-72 shrink-0 snap-center overflow-hidden rounded-xl sm:h-[26rem] sm:w-auto sm:rounded-none",
                business.photos.length > 1 ? "w-[82%]" : "w-full",
              )}
            >
              <BusinessImage
                src={photo.url}
                alt={photo.alt ?? `${business.name} photo ${index + 1}`}
                fill
                sizes={
                  index === 0
                    ? "(max-width: 639px) 88vw, 66vw"
                    : "(max-width: 639px) 76vw, 33vw"
                }
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                className="absolute inset-0 size-full object-cover"
              />
            </div>
          ))}
        </div>
      ) : null}

      <header className="border-border grid gap-8 border-b pb-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="flex flex-col justify-center">
          <h1 className="font-display text-ink text-4xl leading-[1.05] text-balance sm:text-6xl">
            {business.name}
          </h1>
          <div className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-lg">
            {ratingSummary.count > 0 ? (
              <span className="text-foreground inline-flex items-center gap-2 font-medium">
                <RatingStars value={ratingSummary.average} size="sm" />
                <span className="tabular-nums">{ratingSummary.average.toFixed(1)}</span>
                <span className="text-muted-foreground font-normal">
                  ({ratingSummary.count})
                </span>
              </span>
            ) : null}
            <span>
              {[kind, [business.suburb, business.city].filter(Boolean).join(", ")]
                .filter(Boolean)
                .join(" · ")}
              {business.priceLevel ? (
                <span className="whitespace-nowrap">
                  {" · "}
                  {"₹".repeat(business.priceLevel)}
                </span>
              ) : null}
            </span>
            <VerifiedBadge verified={business.isVerified} />
            <ClaimedBadge claimed={business.isClaimed} verified={business.isVerified} />
            {business.openNow === true ? (
              <Badge className="ap-status-success">Open now</Badge>
            ) : business.openNow === false ? (
              <Badge variant="outline">Closed</Badge>
            ) : null}
          </div>
          {description ? (
            <p className="mt-5 max-w-prose text-lg leading-relaxed">{description}</p>
          ) : null}
          <div className="mt-8 hidden flex-wrap gap-3 lg:flex">
            {business.phone ? (
              <Button asChild size="lg">
                <a href={`tel:${business.phone}`}>
                  <Phone className="size-4" aria-hidden />
                  Call {business.phone}
                </a>
              </Button>
            ) : null}
            <Button asChild size="lg" variant={business.phone ? "outline" : "default"}>
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                <Navigation className="size-4" aria-hidden />
                Directions
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
            {website}
          </div>
          <div className="mt-6 empty:hidden lg:hidden">{website}</div>
        </div>
        <div>
          {business.lat != null && business.lng != null ? (
            <BusinessLocationMap
              id={business.id}
              name={business.name}
              position={{ lat: business.lat, lng: business.lng }}
            />
          ) : null}
          <h2 id="location-heading" className="sr-only">
            Location
          </h2>
          <p className="mt-3 flex items-start gap-2">
            <MapPin className="text-sea mt-1 size-4 shrink-0" aria-hidden />
            {address || "Address not listed yet"}
          </p>
        </div>
      </header>

      {sections.length > 1 ? (
        <nav
          aria-label="Business profile sections"
          className="border-border bg-background sticky top-[calc(var(--ap-chrome-top)+var(--ap-header-height))] z-30 flex [scrollbar-width:none] gap-6 overflow-x-auto border-b [&::-webkit-scrollbar]:hidden"
        >
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="text-muted-foreground hover:text-foreground inline-flex min-h-12 shrink-0 items-center font-medium"
            >
              {label}
            </a>
          ))}
        </nav>
      ) : null}

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="space-y-14">
          {hasProducts ? (
            <section aria-labelledby="products-heading">
              <h2 id="products-heading" className="font-display text-ink text-3xl">
                Products & dishes
              </h2>
              <ul className="border-border mt-4 border-t">
                {business.products.map((item) => (
                  <li key={item.id} className="border-border border-b py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        {item.description ? (
                          <p className="text-muted-foreground mt-1 text-sm">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                      {formatPrice(item.priceCents) ? (
                        <span className="font-medium tabular-nums">
                          {formatPrice(item.priceCents)}
                        </span>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {hasServices ? (
            <section aria-labelledby="services-heading">
              <h2 id="services-heading" className="font-display text-ink text-3xl">
                Services
              </h2>
              <ul className="border-border mt-4 border-t">
                {business.services.map((item) => (
                  <li key={item.id} className="border-border border-b py-4">
                    <p className="font-medium">{item.name}</p>
                    {item.description ? (
                      <p className="text-muted-foreground mt-1 text-sm">
                        {item.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {hasMenu ? (
            <section aria-labelledby="menu-heading">
              <h2 id="menu-heading" className="font-display text-ink text-3xl">
                Menu
              </h2>
              <div className="mt-4 space-y-6">
                {business.menu.map((menu) => (
                  <div key={menu.id}>
                    <p className="text-sea text-sm font-medium">{menu.name}</p>
                    {menu.categories.map((cat) => (
                      <div key={cat.id} className="mt-3">
                        <h3 className="text-foreground text-sm font-medium">
                          {cat.name}
                        </h3>
                        <ul className="mt-2">
                          {cat.items.map((item) => (
                            <li
                              key={item.id}
                              className="border-border flex justify-between gap-3 border-b py-3"
                            >
                              <span>{item.name}</span>
                              <span className="font-medium tabular-nums">
                                {formatPrice(item.priceCents) ?? ""}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {hasOffers ? (
            <section aria-labelledby="offers-heading">
              <h2 id="offers-heading" className="font-display text-ink text-3xl">
                Offers
              </h2>
              <ul className="mt-4 space-y-3">
                {business.offers.map((offer) => (
                  <li
                    key={offer.id}
                    className="border-border/70 bg-mist rounded-xl border px-4 py-3"
                  >
                    <p className="font-medium">{offer.title}</p>
                    {offer.discountLabel ? (
                      <p className="text-sea text-sm">{offer.discountLabel}</p>
                    ) : null}
                    {offer.description ? (
                      <p className="text-muted-foreground mt-1 text-sm">
                        {offer.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {business.amenities.length > 0 ? (
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="font-display text-ink text-3xl">
                Good to know
              </h2>
              <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {business.amenities.map((a) => (
                  <li key={a.key}>{a.label}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <BusinessReviewsSection
            businessId={business.id}
            businessSlug={business.slug}
            initialSummary={ratingSummary}
            initialReviews={initialReviews}
            initialOwnReview={null}
            signedIn={false}
          />
        </div>

        <aside className="space-y-10 lg:sticky lg:top-[var(--ap-header-offset)] lg:self-start">
          <div>
            <h2 id="hours-heading" className="font-display text-ink text-2xl">
              Opening hours
            </h2>
            {business.hours.length === 0 ? (
              <p className="text-muted-foreground mt-2">
                Hours not listed yet.{business.phone ? " Call ahead to check." : null}
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {business.hours
                  .slice()
                  .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
                  .map((h) => (
                    <li
                      key={h.dayOfWeek}
                      className={
                        DAY_LABELS[h.dayOfWeek] === todayName
                          ? "bg-secondary -mx-2 flex justify-between gap-3 rounded-lg px-2 py-1 font-medium"
                          : "flex justify-between gap-3"
                      }
                    >
                      <span
                        className={
                          DAY_LABELS[h.dayOfWeek] === todayName
                            ? "text-foreground"
                            : "text-muted-foreground"
                        }
                      >
                        {DAY_LABELS[h.dayOfWeek]}
                        {DAY_LABELS[h.dayOfWeek] === todayName ? " · Today" : ""}
                      </span>
                      <span>
                        {h.isClosed
                          ? "Closed"
                          : `${h.opensAt?.slice(0, 5) ?? "—"} – ${h.closesAt?.slice(0, 5) ?? "—"}`}
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </div>

          <BusinessOwnerPanel businessId={business.id} isClaimed={business.isClaimed} />
        </aside>
      </div>

      <div className="bg-background border-border fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t p-3 [padding-right:max(0.75rem,env(safe-area-inset-right))] [padding-bottom:calc(0.75rem+env(safe-area-inset-bottom))] [padding-left:max(0.75rem,env(safe-area-inset-left))] lg:hidden">
        {business.phone ? (
          <Button asChild className="min-h-11 flex-1">
            <a href={`tel:${business.phone}`}>
              <Phone className="size-4" aria-hidden />
              Call
            </a>
          </Button>
        ) : null}
        <Button
          asChild
          variant={business.phone ? "outline" : "default"}
          className="min-h-11 flex-1"
        >
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
            <Navigation className="size-4" aria-hidden />
            Directions
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
      </div>
    </main>
  );
}
