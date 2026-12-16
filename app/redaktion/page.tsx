import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "./actions";
import { requireEditor } from "./guard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Redaktion", robots: { index: false } };

type Row = {
  id: string;
  slug: string;
  title: string;
  status: "draft" | "published";
  updated_at: string;
  category: { name: string } | null;
};

type Props = { searchParams: Promise<{ meldung?: string }> };

export default async function EditorHome({ searchParams }: Props) {
  const { supabase, user } = await requireEditor();
  const { meldung } = await searchParams;

  const { data, error } = await supabase
    .from("articles")
    .select("id, slug, title, status, updated_at, category:categories(name)")
    .order("updated_at", { ascending: false });
  const articles = (data ?? []) as unknown as Row[];
  const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeZone: "Europe/Berlin" });

  return (
    <>
      <div className="toolbar">
        <h1>Redaktion</h1>
        <div className="form">
          <div className="row">
            <Link className="button" href="/redaktion/neu">
              Neuer Artikel
            </Link>
            <form action={logout}>
              <button className="button secondary" type="submit">
                Abmelden
              </button>
            </form>
          </div>
        </div>
      </div>
      <p className="muted small">Angemeldet als {user.email}</p>

      {meldung === "gespeichert" && <p className="notice">Der Artikel wurde gespeichert.</p>}
      {meldung === "geloescht" && <p className="notice">Der Artikel wurde gelöscht.</p>}
      {error && (
        <p className="notice error" role="alert">
          Die Artikel konnten nicht geladen werden: {error.message}
        </p>
      )}

      {articles.length === 0 && !error ? (
        <p className="muted">Es gibt noch keine Artikel. Lege den ersten an.</p>
      ) : (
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
                  <Link href={`/redaktion/${a.id}`}>{a.title}</Link>
                </td>
                <td>{a.category?.name ?? "–"}</td>
                <td>
                  <span className={a.status === "published" ? "badge" : "badge draft"}>
                    {a.status === "published" ? "Veröffentlicht" : "Entwurf"}
                  </span>
                </td>
                <td>{date.format(new Date(a.updated_at))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
