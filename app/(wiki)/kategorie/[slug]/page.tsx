import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryWithArticles } from "@/lib/data";

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCategoryWithArticles(slug);
  if (!result) return { title: "Kategorie nicht gefunden" };
  return { title: result.category.name, description: result.category.description };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const result = await getCategoryWithArticles(slug);
  if (!result) notFound();
  const { category, articles } = result;

  return (
    <>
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
