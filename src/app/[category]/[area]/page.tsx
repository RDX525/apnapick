import { SEO_CATEGORIES } from "@/config/seo-taxonomy";
import { generateSeoHubMetadata, renderSeoHubPage } from "@/features/seo/seo-hub-page";

type Props = { params: Promise<{ category: string; area: string }> };

export function generateStaticParams() {
  return SEO_CATEGORIES.map(({ slug }) => ({ category: slug, area: "pune" }));
}

export async function generateMetadata({ params }: Props) {
  return generateSeoHubMetadata({ params });
}

export default async function CategoryAreaPage({ params }: Props) {
  return renderSeoHubPage({ params });
}
