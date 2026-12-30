import { generateSeoHubMetadata, renderSeoHubPage } from "@/features/seo/seo-hub-page";

type Props = {
  params: Promise<{ category: string; area: string; facet: string }>;
};

/** Built on first visit, then served from cache. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  return generateSeoHubMetadata({ params });
}

export default async function CategoryAreaFacetPage({ params }: Props) {
  return renderSeoHubPage({ params });
}
