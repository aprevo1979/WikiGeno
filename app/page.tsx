import Link from "next/link";
import { getArticles, getCategories } from "@/lib/data";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export default async function HomePage() {
  const [categories, articles] = await Promise.all([getCategories(), getArticles()]);

  return (
    <>
      <section className="hero">
        <h1>Alles zur Rechtsform Genossenschaft</h1>
        <p>
          {SITE.name} erklärt die eingetragene Genossenschaft verständlich und mit Verweis auf das Gesetz: von der
          Gründung über die Organe bis zur Prüfung.
        </p>
        <form className="search" action="/suche" role="search">
          <input type="search" name="q" placeholder="Zum Beispiel: Vorstand, Satzung, Prüfung" aria-label="Suchbegriff" />
          <button type="submit">Suchen</button>
        </form>
      </section>

      <section aria-labelledby="themen">
        <h2 id="themen">Themen</h2>
        <ul className="grid">
          {categories.map((category) => {
            const inCategory = articles.filter((a) => a.category?.slug === category.slug);
            return (
              <li key={category.slug} className="card">
                <h3>
                  <Link href={`/kategorie/${category.slug}`}>{category.name}</Link>
                </h3>
                <p>{category.description}</p>
                <ul>
                  {inCategory.slice(0, 6).map((a) => (
                    <li key={a.slug}>
                      <Link href={`/wiki/${a.slug}`}>{a.title}</Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="muted small" style={{ marginTop: "2rem" }}>
        {articles.length} Artikel · <Link href="/artikel">Alle Artikel von A bis Z</Link>
      </p>
    </>
  );
}
