import { SEO_CATEGORIES } from "@/config/seo-taxonomy";
import { generateSeoHubMetadata, renderSeoHubPage } from "@/features/seo/seo-hub-page";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return SEO_CATEGORIES.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({ params }: Props) {
  return generateSeoHubMetadata({ params });
}

export default async function CategoryPage({ params }: Props) {
  return renderSeoHubPage({ params });
}
