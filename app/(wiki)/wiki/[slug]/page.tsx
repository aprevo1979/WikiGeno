import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { getArticle } from "@/lib/data";
import { renderMarkdown } from "@/lib/markdown";
import { PUBLISHER, absolute, shareMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const revalidate = 300;

// Artikel werden beim ersten Aufruf erzeugt und danach zwischengespeichert.
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [article, settings] = await Promise.all([getArticle(slug), getSettings()]);
  if (!article) return { title: "Artikel nicht gefunden" };
  return {
    title: article.title,
    description: article.summary,
    ...shareMeta({
      title: article.title,
      description: article.summary,
      path: `/wiki/${article.slug}`,
      siteName: settings.siteName,
      modified: article.updated_at,
    }),
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [article, settings] = await Promise.all([getArticle(slug), getSettings()]);
  if (!article) notFound();

  const { html, toc } = renderMarkdown(article.content);
  const updated = new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeZone: "Europe/Berlin" }).format(
    new Date(article.updated_at),
  );

  const url = absolute(`/wiki/${article.slug}`);

  // Nummerierung wie im Wikipedia-Inhaltsverzeichnis: 1, 1.1, 2 …
  let major = 0;
  let minor = 0;
  const numbered = toc.map((entry) => {
    if (entry.depth <= 2) {
      major += 1;
      minor = 0;
      return { ...entry, number: String(major) };
    }
    minor += 1;
    return { ...entry, number: `${Math.max(major, 1)}.${minor}` };
  });

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: article.title,
              description: article.summary,
              inLanguage: "de",
              dateModified: article.updated_at,
              mainEntityOfPage: url,
              url,
              ...(article.category ? { articleSection: article.category.name } : {}),
              author: PUBLISHER,
              publisher: PUBLISHER,
              isPartOf: { "@type": "WebSite", name: settings.siteName, url: absolute("/") },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Startseite", item: absolute("/") },
                ...(article.category
                  ? [
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: article.category.name,
                        item: absolute(`/kategorie/${article.category.slug}`),
                      },
                    ]
                  : []),
                { "@type": "ListItem", position: article.category ? 3 : 2, name: article.title, item: url },
              ],
            },
          ],
        }}
      />
      <h1>{article.title}</h1>

      <div className="page-tabs">
        <ul>
          <li className="current">
            <span>Artikel</span>
          </li>
        </ul>
        <ul>
          <li className="current">
            <span>Lesen</span>
          </li>
          <li>
            <Link href={`/content/artikel/${article.id}`} prefetch={false} rel="nofollow">
              Bearbeiten
            </Link>
          </li>
        </ul>
      </div>

      <p className="site-sub">Aus {settings.siteName}</p>

      {numbered.length >= 3 && (
        <nav className="toc" aria-label="Inhaltsverzeichnis">
          <span className="toc-title">Inhaltsverzeichnis</span>
          <ol>
            {numbered.map((entry) => (
              <li key={entry.id} className={`depth-${entry.depth}`}>
                <a href={`#${entry.id}`}>
                  <span className="toc-number">{entry.number}</span>
                  {entry.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

      {article.category && (
        <div className="catlinks">
          Kategorie: <Link href={`/kategorie/${article.category.slug}`}>{article.category.name}</Link>
        </div>
      )}
      <p className="article-meta">Diese Seite wurde zuletzt am {updated} bearbeitet.</p>
    </article>
  );
}
