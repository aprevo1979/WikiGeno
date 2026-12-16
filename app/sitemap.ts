import type { MetadataRoute } from "next";
import { getArticles, getCategories } from "@/lib/data";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories] = await Promise.all([getArticles(), getCategories()]);
  return [
    { url: `${SITE.url}/` },
    { url: `${SITE.url}/artikel` },
    ...categories.map((c) => ({ url: `${SITE.url}/kategorie/${c.slug}` })),
    ...articles.map((a) => ({ url: `${SITE.url}/wiki/${a.slug}`, lastModified: new Date(a.updated_at) })),
  ];
}
