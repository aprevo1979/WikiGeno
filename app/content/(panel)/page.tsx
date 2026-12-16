import Link from "next/link";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { claudeConfigured } from "@/lib/claude";
import { requireEditor } from "@/lib/content/guard";
import { adminConfigured } from "@/lib/supabase/admin";

const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });

export default async function DashboardPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const { supabase, profile } = await requireEditor();

  const count = (status: string) =>
    supabase.from("articles").select("id", { count: "exact", head: true }).eq("status", status);
  const [published, drafts, recent] = await Promise.all([
    count("published"),
    count("draft"),
    supabase.from("articles").select("id, title, status, updated_at").order("updated_at", { ascending: false }).limit(8),
  ]);

  return (
    <>
      <h1>Übersicht</h1>
      <Flash params={params} />
      <p>
        Angemeldet als {profile.display_name || profile.email} ({profile.role === "admin" ? "Administrator" : "Benutzer"}).
      </p>

      {(!adminConfigured || !claudeConfigured) && (
        <p className="notice error">
          Auf dem Server fehlt noch:{" "}
          {[!adminConfigured && "SUPABASE_SECRET_KEY (Benutzerverwaltung, Import)", !claudeConfigured && "ANTHROPIC_API_KEY (KI-Assistent)"]
            .filter(Boolean)
            .join(" und ")}
          .
        </p>
      )}

      <div className="cards">
        <div className="card">
          <strong>{published.count ?? 0}</strong>veröffentlichte Artikel
        </div>
        <div className="card">
          <strong>{drafts.count ?? 0}</strong>Entwürfe
        </div>
      </div>

      <div className="row" style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <Link className="button" href="/content/artikel/neu">
          Neuer Artikel
        </Link>
        <Link className="button secondary" href="/content/import">
          PDF oder Text importieren
        </Link>
      </div>

      <h2>Zuletzt bearbeitet</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Titel</th>
            <th>Status</th>
            <th>Geändert</th>
          </tr>
        </thead>
        <tbody>
          {(recent.data ?? []).map((a) => (
            <tr key={a.id}>
              <td>
                <Link href={`/content/artikel/${a.id}`}>{a.title}</Link>
              </td>
              <td>
                <span className={a.status === "published" ? "badge ok" : "badge"}>
                  {a.status === "published" ? "veröffentlicht" : "Entwurf"}
                </span>
              </td>
              <td>{date.format(new Date(a.updated_at))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
