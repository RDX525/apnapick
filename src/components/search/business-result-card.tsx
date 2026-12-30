"use client";

import { memo } from "react";
import Link from "next/link";
import { MessageCircle, Navigation, Phone, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VerifiedBadge, ClaimedBadge } from "@/components/trust/verified-badge";
import { formatDistance } from "@/lib/geo/distance";
import { formatInrFromCents } from "@/lib/money/inr";
import { mapsSearchDirectionsUrl, telHref, whatsappHref } from "@/lib/contact/phone";
import { trackBusinessAction } from "@/lib/search/track-business-action";
import { cn } from "@/lib/utils";
import type { RankedSearchResult } from "@/domain/search/types";
import type { ConsumerBusinessCard } from "@/domain/consumer/types";
import { BusinessImage } from "@/components/media/business-image";
import { getSeoCategory } from "@/config/seo-taxonomy";
import { describeListing } from "@/lib/business/listing-kind";
import { isUsableImageSrc } from "@/lib/media/photo-url";

type CardModel = {
  businessId: string;
  slug: string;
  name: string;
  description?: string | null;
  avgRating: number;
  reviewCount: number;
  distanceM?: number | null;
  suburb?: string | null;
  city?: string | null;
  categoryLabel?: string | null;
  matchedItem?: string | null;
  matchedItemPriceCents?: number | null;
  phone?: string | null;
  priceLevel?: number | null;
  openNow?: boolean | null;
  isVerified?: boolean;
  isClaimed?: boolean;
  coverImageUrl?: string | null;
  categorySlugs?: string[];
};

function fromSearchResult(result: RankedSearchResult): CardModel {
  return {
    businessId: result.businessId,
    slug: result.slug,
    name: result.name,
    description: result.description,
    avgRating: result.avgRating,
    reviewCount: result.reviewCount,
    distanceM: result.distanceM,
    suburb: result.suburb,
    city: result.city,
    categoryLabel: getSeoCategory(result.categories?.[0] ?? "")?.name ?? null,
    matchedItem: result.matchedItemName,
    matchedItemPriceCents: result.matchedItemPriceCents,
    phone: result.phone,
    priceLevel: result.priceLevel,
    openNow: result.openNow,
    isVerified: Boolean(result.isVerified),
    isClaimed: result.isClaimed,
    coverImageUrl: result.imageUrl,
    categorySlugs: result.categories,
  };
}

function fromConsumerCard(card: ConsumerBusinessCard): CardModel {
  return {
    businessId: card.id,
    slug: card.slug,
    name: card.name,
    description: card.description,
    avgRating: card.avgRating,
    reviewCount: card.reviewCount,
    distanceM: card.distanceM,
    suburb: card.suburb,
    city: card.city,
    categoryLabel: card.categoryLabel,
    matchedItem: card.matchedItem,
    matchedItemPriceCents: card.matchedItemPriceCents,
    phone: card.phone,
    priceLevel: card.priceLevel,
    openNow: card.openNow,
    isVerified: Boolean(card.isVerified),
    isClaimed: card.isClaimed,
    coverImageUrl: card.coverImageUrl,
    categorySlugs: card.categorySlugs,
  };
}

function directionsHref(model: CardModel): string {
  const destination = [model.name, model.suburb, model.city ?? "Pune"]
    .filter(Boolean)
    .join(", ");
  return mapsSearchDirectionsUrl(destination);
}

type Props = {
  result?: RankedSearchResult;
  business?: ConsumerBusinessCard;
  className?: string;
  priority?: boolean;
  /** Position in the list, matching the numbered pin on the map. */
  number?: number;
  selected?: boolean;
  onSelect?: () => void;
  searchEventId?: string | null;
  queryNormalized?: string | null;
};

export const BusinessResultCard = memo(function BusinessResultCard({
  result,
  business,
  className,
  priority = false,
  number,
  selected,
  onSelect,
  searchEventId,
  queryNormalized,
}: Props) {
  const model = result
    ? fromSearchResult(result)
    : business
      ? fromConsumerCard(business)
      : null;
  if (!model) return null;

  const track = (
    action: "click" | "call" | "directions" | "website" | "save" | "share" | "view",
  ) => {
    trackBusinessAction({
      businessId: model.businessId,
      action,
      searchEventId,
      queryNormalized,
    });
  };

  const imageSrc = isUsableImageSrc(model.coverImageUrl) ? model.coverImageUrl : null;
  const wa = model.phone
    ? whatsappHref(model.phone, `Hi, I found ${model.name} on ApnaPick`)
    : null;
  const callHref = model.phone ? telHref(model.phone) : null;
  const rupeePrice =
    model.matchedItemPriceCents != null
      ? formatInrFromCents(model.matchedItemPriceCents)
      : null;

  const { kind, description } = describeListing(model.description, model.categoryLabel);
  const facts = [
    kind,
    model.suburb,
    model.distanceM != null ? formatDistance(model.distanceM) : null,
    !rupeePrice && model.priceLevel ? "₹".repeat(model.priceLevel) : null,
  ].filter(Boolean);

  return (
    <article
      className={cn(
        "border-border hover:bg-secondary/60 relative flex items-center gap-4 border-b py-5 transition-colors sm:gap-5",
        selected && "bg-secondary",
        className,
      )}
      onMouseEnter={onSelect}
      onFocusCapture={onSelect}
    >
      {number != null ? (
        <span
          className="text-sea w-6 shrink-0 self-start pt-0.5 text-right text-sm font-semibold tabular-nums"
          aria-hidden
        >
          {number}
        </span>
      ) : null}
      {imageSrc ? (
        <div className="bg-secondary relative size-20 shrink-0 self-start overflow-hidden rounded-lg sm:size-28">
          <BusinessImage
            src={imageSrc}
            alt=""
            fill
            sizes="112px"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      ) : null}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="font-display text-ink text-xl leading-snug">
            <Link
              href={`/b/${model.slug}`}
              onClick={() => track("click")}
              className="focus-visible:after:ring-ring outline-none after:absolute after:inset-0 after:rounded-md hover:underline hover:underline-offset-4 focus-visible:after:ring-2"
            >
              {model.name}
            </Link>
          </h2>
          <VerifiedBadge verified={Boolean(model.isVerified)} />
          <ClaimedBadge
            claimed={Boolean(model.isClaimed)}
            verified={Boolean(model.isVerified)}
          />
          {model.openNow === true ? (
            <Badge className="ap-status-success">Open</Badge>
          ) : model.openNow === false ? (
            <Badge variant="outline">Closed</Badge>
          ) : null}
        </div>
        <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 text-[0.9375rem]">
          {model.reviewCount > 0 ? (
            <span className="text-foreground inline-flex items-center gap-1 font-medium">
              <Star className="fill-star text-star size-3.5" aria-hidden />
              {model.avgRating.toFixed(1)}
              <span className="text-muted-foreground font-normal">
                ({model.reviewCount})
              </span>
            </span>
          ) : null}
          <span>{facts.join(" · ")}</span>
        </p>
        {model.matchedItem ? (
          <p className="mt-1.5 text-[0.9375rem]">
            <span className="font-medium">{model.matchedItem}</span>
            {rupeePrice ? <span className="tabular-nums"> for {rupeePrice}</span> : null}
          </p>
        ) : null}
        {description ? (
          <p className="text-muted-foreground mt-1.5 line-clamp-2 max-w-prose text-[0.9375rem]">
            {description}
          </p>
        ) : null}
      </div>

      <div className="relative z-10 flex shrink-0 gap-2">
        {wa ? (
          <Button
            asChild
            size="icon-lg"
            variant="outline"
            className="hidden min-[420px]:inline-flex"
          >
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp"
              aria-label={`WhatsApp ${model.name}`}
              onClick={() => track("call")}
            >
              <MessageCircle className="size-4" aria-hidden />
            </a>
          </Button>
        ) : null}
        {callHref ? (
          <Button asChild size="icon-lg" variant="outline">
            <a
              href={callHref}
              title="Call"
              aria-label={`Call ${model.name}`}
              onClick={() => track("call")}
            >
              <Phone className="size-4" aria-hidden />
            </a>
          </Button>
        ) : null}
        <Button asChild size="icon-lg" variant="outline">
          <a
            href={directionsHref(model)}
            target="_blank"
            rel="noopener noreferrer"
            title="Directions"
            aria-label={`Directions to ${model.name}`}
            onClick={() => track("directions")}
          >
            <Navigation className="size-4" aria-hidden />
          </a>
        </Button>
      </div>
    </article>
  );
});
