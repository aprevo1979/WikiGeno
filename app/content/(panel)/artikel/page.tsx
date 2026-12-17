import type { Metadata } from "next";
import Link from "next/link";
import { ArticleTable, type ArticleRow } from "@/components/content/ArticleTable";
import { Flash } from "@/components/content/Flash";
import { requireEditor } from "@/lib/content/guard";

export const metadata: Metadata = { title: "Artikel" };

const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });

type Row = {
  id: string;
  title: string;
  status: string;
  updated_at: string;
  category: { name: string } | null;
};

type Params = Promise<{ ok?: string; fehler?: string; status?: string }>;

export default async function ArticleListPage({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  // Ohne Angabe in der Adresse entscheidet die Seite selbst (siehe unten).
  const requested = params.status === "all" || params.status === "draft" || params.status === "published" ? params.status : "";
  const { supabase, profile } = await requireEditor();
  const { data, error } = await supabase
    .from("articles")
    .select("id, title, status, updated_at, category:categories(name)")
    .order("title");
  const articles = (data ?? []) as unknown as Row[];

  const drafts = articles.filter((a) => a.status !== "published").length;
  // Beim Aufrufen zeigt die Liste die Entwürfe, denn sie warten auf die Redaktion.
  // Gibt es keine (mehr), zeigt sie alle Artikel statt einer leeren Ansicht.
  const filter = drafts === 0 && requested !== "published" ? "all" : requested || "draft";
  const filters = [
    { key: "all", label: "Alle", count: articles.length },
    { key: "draft", label: "Entwürfe", count: drafts },
    { key: "published", label: "Veröffentlicht", count: articles.length - drafts },
  ];

  const rows: ArticleRow[] = articles
    .filter((a) => filter === "all" || (filter === "published") === (a.status === "published"))
    .map((a) => ({
      id: a.id,
      title: a.title,
      category: a.category?.name ?? "–",
      published: a.status === "published",
      changed: `${date.format(new Date(a.updated_at))} Uhr`,
    }));

  return (
    <>
      <div className="toolbar">
        <h1>Artikel</h1>
        <Link className="button" href="/content/artikel/neu">
          Neuer Artikel
        </Link>
      </div>
      <Flash params={params} />
      {error && <p className="notice error">Die Artikel konnten nicht geladen werden: {error.message}</p>}
      <nav className="filters" aria-label="Nach Status filtern">
        {filters.map((f) => (
          <Link
            key={f.key}
            href={`/content/artikel?status=${f.key}`}
            aria-current={f.key === filter ? "page" : undefined}
          >
            {f.label} ({f.count})
          </Link>
        ))}
      </nav>
      <ArticleTable rows={rows} filter={requested} canDelete={profile.role === "admin"} />
    </>
  );
}
