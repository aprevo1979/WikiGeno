import type { Metadata } from "next";
import Link from "next/link";
import { searchArticles } from "@/lib/data";

export const metadata: Metadata = {
  title: "Suche",
  robots: { index: false },
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const results = query ? await searchArticles(query) : [];

  return (
    <>
      <h1>Suche</h1>
      <form className="search" action="/suche" role="search" style={{ margin: "1rem 0 1.5rem", maxWidth: "34rem" }}>
        <input type="search" name="q" defaultValue={query} placeholder="Suchbegriff" aria-label="Suchbegriff" />
        <button type="submit">Suchen</button>
      </form>

      {!query && <p className="muted">Gib einen Suchbegriff ein, zum Beispiel „Vorstand“ oder „Satzung“.</p>}

      {query && results.length === 0 && (
        <p>
          Zu „{query}“ gibt es noch keinen Artikel. Vielleicht hilft die <Link href="/artikel">Übersicht aller Artikel</Link>.
        </p>
      )}

      {results.length > 0 && (
        <>
          <p className="muted">
            {results.length} {results.length === 1 ? "Treffer" : "Treffer"} für „{query}“
          </p>
          <ul className="article-list">
            {results.map((a) => (
              <li key={a.slug}>
                <Link href={`/wiki/${a.slug}`}>{a.title}</Link>
                <p>{a.summary}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
