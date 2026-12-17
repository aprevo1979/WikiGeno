import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { getArticles, getCategories } from "@/lib/data";
import { PUBLISHER, absolute, shareMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { SITE } from "@/lib/site";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return shareMeta({
    title: `${settings.siteName} – ${settings.tagline}`,
    description: SITE.description,
    path: "/",
    siteName: settings.siteName,
  });
}

export default async function HomePage() {
  const [categories, articles, settings] = await Promise.all([getCategories(), getArticles(), getSettings()]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: settings.siteName,
          description: SITE.description,
          url: absolute("/"),
          inLanguage: "de",
          publisher: PUBLISHER,
        }}
      />
      <section className="welcome">
        <h1>Willkommen bei {settings.siteName}</h1>
        <p>{settings.tagline}</p>
        <p className="muted small">
          <Link href="/artikel">{articles.length} Artikel</Link> zur eingetragenen Genossenschaft: Gründung, Satzung,
          Organe, Mitgliedschaft und Prüfung.
        </p>
      </section>

      <ul className="portal-grid">
        {categories.map((category) => {
          const inCategory = articles.filter((a) => a.category?.slug === category.slug);
          return (
            <li key={category.slug} className="portal">
              <h2>
                <Link href={`/kategorie/${category.slug}`}>{category.name}</Link>
              </h2>
              <div className="portal-body">
                <p>{category.description}</p>
                <ul>
                  {inCategory.slice(0, 8).map((a) => (
                    <li key={a.slug}>
                      <Link href={`/wiki/${a.slug}`}>{a.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
