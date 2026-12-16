import type { Metadata } from "next";
import Link from "next/link";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { requireEditor } from "@/lib/content/guard";

export const metadata: Metadata = { title: "Artikel" };

const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });

type Row = {
  id: string;
  slug: string;
  title: string;
  status: string;
  updated_at: string;
  category: { name: string } | null;
};

export default async function ArticleListPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const { supabase } = await requireEditor();
  const { data, error } = await supabase
    .from("articles")
    .select("id, slug, title, status, updated_at, category:categories(name)")
    .order("title");
  const articles = (data ?? []) as unknown as Row[];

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
      <table className="table">
        <thead>
          <tr>
            <th>Titel</th>
            <th>Kategorie</th>
            <th>Status</th>
            <th>Geändert</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((a) => (
            <tr key={a.id}>
              <td>
                <Link href={`/content/artikel/${a.id}`}>{a.title}</Link>
              </td>
              <td>{a.category?.name ?? "–"}</td>
              <td>
                <span className={a.status === "published" ? "badge ok" : "badge"}>
                  {a.status === "published" ? "veröffentlicht" : "Entwurf"}
                </span>
              </td>
              <td style={{ whiteSpace: "nowrap" }}>{date.format(new Date(a.updated_at))} Uhr</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
