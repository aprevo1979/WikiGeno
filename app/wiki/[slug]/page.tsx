import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/data";
import { renderMarkdown } from "@/lib/markdown";

export const revalidate = 300;

// Artikel werden beim ersten Aufruf erzeugt und danach zwischengespeichert.
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Artikel nicht gefunden" };
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/wiki/${article.slug}` },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const { html, toc } = renderMarkdown(article.content);
  const updated = new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeZone: "Europe/Berlin" }).format(
    new Date(article.updated_at),
  );
  const hasToc = toc.length >= 2;

  return (
    <article>
      <p className="breadcrumb">
        <Link href="/">Startseite</Link>
        {article.category && (
          <>
            {" › "}
            <Link href={`/kategorie/${article.category.slug}`}>{article.category.name}</Link>
          </>
        )}
      </p>
      <h1>{article.title}</h1>

      <div className={hasToc ? "article-layout has-toc" : "article-layout"}>
        <div>
          {article.summary && <p className="lead prose">{article.summary}</p>}
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          <p className="article-meta">Zuletzt geändert am {updated}.</p>
        </div>

        {hasToc && (
          <nav className="toc" aria-label="Inhaltsverzeichnis">
            <strong>Inhalt</strong>
            <ol>
              {toc.map((entry) => (
                <li key={entry.id} className={`depth-${entry.depth}`}>
                  <a href={`#${entry.id}`}>{entry.text}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
    </article>
  );
}
