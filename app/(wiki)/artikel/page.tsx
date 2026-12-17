import type { Metadata } from "next";
import Link from "next/link";
import { getArticles } from "@/lib/data";
import { shareMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = "Alle Artikel";
  const description = `Alle Artikel von ${settings.siteName} zur eingetragenen Genossenschaft von A bis Z.`;
  return { title, description, ...shareMeta({ title, description, path: "/artikel", siteName: settings.siteName }) };
}

function initial(title: string): string {
  const first = title.trim().charAt(0).toUpperCase();
  const map: Record<string, string> = { Ä: "A", Ö: "O", Ü: "U" };
  const letter = map[first] ?? first;
  return /[A-Z]/.test(letter) ? letter : "#";
}

export default async function AllArticlesPage() {
  const articles = await getArticles();
  const groups = new Map<string, typeof articles>();
  for (const article of articles) {
    const key = initial(article.title);
    groups.set(key, [...(groups.get(key) ?? []), article]);
  }
  const letters = [...groups.keys()].sort((a, b) => a.localeCompare(b, "de"));

  return (
    <>
      <h1>Alle Artikel</h1>
      <p className="muted">{articles.length} Artikel von A bis Z</p>

      {letters.map((letter) => (
        <section key={letter} aria-labelledby={`buchstabe-${letter}`}>
          <h2 id={`buchstabe-${letter}`} className="letter">
            {letter}
          </h2>
          <ul className="article-list">
            {groups.get(letter)!.map((a) => (
              <li key={a.slug}>
                <Link href={`/wiki/${a.slug}`}>{a.title}</Link>
                <p>{a.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
