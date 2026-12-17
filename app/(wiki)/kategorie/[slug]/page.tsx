import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { getCategoryWithArticles } from "@/lib/data";
import { absolute, shareMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [result, settings] = await Promise.all([getCategoryWithArticles(slug), getSettings()]);
  if (!result) return { title: "Kategorie nicht gefunden" };
  const { name: title, description } = result.category;
  return {
    title,
    description,
    ...shareMeta({ title, description, path: `/kategorie/${result.category.slug}`, siteName: settings.siteName }),
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const result = await getCategoryWithArticles(slug);
  if (!result) notFound();
  const { category, articles } = result;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Startseite", item: absolute("/") },
            { "@type": "ListItem", position: 2, name: category.name, item: absolute(`/kategorie/${category.slug}`) },
          ],
        }}
      />
      <p className="site-sub">
        <Link href="/">Startseite</Link> › Kategorie
      </p>
      <h1>Kategorie: {category.name}</h1>
      <p className="lead">{category.description}</p>

      {articles.length === 0 ? (
        <p className="muted">In dieser Kategorie gibt es noch keine Artikel.</p>
      ) : (
        <ul className="article-list">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link href={`/wiki/${a.slug}`}>{a.title}</Link>
              <p>{a.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
