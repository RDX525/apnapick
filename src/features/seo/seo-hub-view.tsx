import Link from "next/link";
import { BusinessResultCard } from "@/components/search/business-result-card";
import { BackLink } from "@/components/navigation/back-link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { EmptyState } from "@/components/states/empty-state";
import type { SeoHubPage } from "@/domain/seo/types";
import { hubStructuredData, jsonLdScript } from "@/lib/seo/json-ld";

export function SeoHubView({ hub }: { hub: SeoHubPage }) {
  const structured = hubStructuredData(hub);
  const relatedLinks = hub.relatedLinks.filter((link) => link.path !== hub.path);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(structured)}
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <BackLink href={hub.breadcrumbs.at(-2)?.path ?? "/"} />
        <Breadcrumbs items={hub.breadcrumbs} />
      </div>
      <h1 className="font-display text-ink mt-6 max-w-4xl text-4xl leading-[1.05] text-balance sm:text-6xl">
        {hub.h1}
      </h1>
      <p className="text-muted-foreground mt-4 max-w-2xl text-lg leading-relaxed">
        {hub.intro}
      </p>
      {relatedLinks.length > 0 ? (
        <nav className="mt-4 flex flex-wrap gap-x-6" aria-label="Related pages">
          {relatedLinks.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              className="text-sea inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}

      {hub.catalogItems.length > 0 ? (
        <section className="mt-10" aria-labelledby="hub-items">
          <h2 id="hub-items" className="font-display text-ink text-2xl">
            Popular items & services
          </h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {hub.catalogItems.map((item) => (
              <li key={`${item.kind}-${item.slug}-${item.path}`}>
                <Link
                  href={item.path}
                  className="ap-surface-interactive block rounded-2xl px-5 py-4 text-sm"
                >
                  <span className="font-medium">{item.name}</span>
                  <span className="text-muted-foreground mt-0.5 block text-xs capitalize">
                    {item.kind}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10" aria-labelledby="hub-listings">
        <h2 id="hub-listings" className="sr-only">
          Local businesses
        </h2>
        <div
          className={
            hub.businesses.length > 0
              ? "border-border grid border-t lg:grid-cols-2 lg:gap-x-16"
              : undefined
          }
        >
          {hub.businesses.length === 0 ? (
            <EmptyState
              title="No matching listings here yet"
              description="Try a broader nearby search while local businesses add more details."
              actionLabel="Search instead"
              actionHref={`/search?q=${encodeURIComponent(
                [hub.itemName, hub.facetName, hub.categoryName, hub.areaName ?? "Pune"]
                  .filter(Boolean)
                  .join(" "),
              )}`}
            />
          ) : (
            hub.businesses.map((b) => <BusinessResultCard key={b.id} business={b} />)
          )}
        </div>
      </section>
    </main>
  );
}
