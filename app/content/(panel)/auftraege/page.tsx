import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/content/AutoRefresh";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { claudeConfigured } from "@/lib/claude";
import { startTask } from "@/lib/content/actions";
import { requireEditor } from "@/lib/content/guard";
import { adminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "KI-Aufträge" };

const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });

// Läuft ein Auftrag länger als das, ist er vermutlich durch einen Neustart des Servers abgebrochen.
const STALE_MS = 45 * 60 * 1000;

type Job = {
  id: string;
  source_name: string;
  instruction: string;
  status: "running" | "done" | "error";
  note: string;
  report: string;
  created_at: string;
};

type Draft = { id: string; title: string; status: string; import_id: string };

export default async function TasksPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const { supabase } = await requireEditor();
  const { data, error } = await supabase
    .from("imports")
    .select("id, source_name, instruction, status, note, report, created_at")
    .eq("kind", "task")
    .order("created_at", { ascending: false })
    .limit(20);
  const jobs = (data ?? []) as Job[];

  const { data: draftRows } = jobs.length
    ? await supabase
        .from("articles")
        .select("id, title, status, import_id")
        .in(
          "import_id",
          jobs.map((job) => job.id),
        )
        .order("title")
    : { data: [] };
  const drafts = (draftRows ?? []) as Draft[];

  const isStale = (job: Job) => job.status === "running" && Date.now() - new Date(job.created_at).getTime() > STALE_MS;
  const running = jobs.some((job) => job.status === "running" && !isStale(job));
  const ready = adminConfigured && claudeConfigured;

  return (
    <>
      <h1>KI-Aufträge</h1>
      <p>
        Beschreibe, was Claude für WikiGeno zusammentragen soll. Claude recherchiert, wählt aus, was für
        Genossenschaften wichtig ist, und speichert das Ergebnis als <strong>Entwürfe</strong> in der Datenbank.
        Veröffentlicht wird erst, wenn jemand aus der Redaktion einen Entwurf geprüft und freigegeben hat.
      </p>
      <Flash params={params} />
      {error && (
        <p className="notice error">
          Die Aufträge konnten nicht geladen werden ({error.message}). Vermutlich fehlt noch die Datenbankänderung
          003_auftraege.sql.
        </p>
      )}
      {!ready && (
        <p className="notice error">
          Aufträge brauchen auf dem Server die Umgebungsvariablen <code>SUPABASE_SECRET_KEY</code> und{" "}
          <code>ANTHROPIC_API_KEY</code>.
        </p>
      )}

      <form className="form" action={startTask}>
        <label>
          Auftrag
          <span className="hint">
            Zum Beispiel: „Nimm den Umsatzsteuer-Anwendungserlass und stelle alles zusammen, was für Genossenschaften
            wichtig ist, vor allem zu Mitgliedsbeiträgen.“
          </span>
          <textarea className="short" name="instruction" required minLength={15} maxLength={4000} />
        </label>
        <label className="check">
          <input type="checkbox" name="web" defaultChecked /> Claude darf im Internet recherchieren (amtliche Quellen
          bevorzugt)
        </label>
        <details>
          <summary>Eigenes Material mitgeben (optional)</summary>
          <div className="form" style={{ marginTop: "0.75rem" }}>
            <label>
              PDF-Datei
              <span className="hint">Bis 20 MB und 600 Seiten.</span>
              <input type="file" name="file" accept="application/pdf,.pdf" />
            </label>
            <label>
              oder Text einfügen
              <textarea className="short" name="text" />
            </label>
          </div>
        </details>
        <p className="muted small">
          Ein Auftrag mit Recherche dauert meist einige Minuten und kostet je nach Umfang etwa einen bis mehrere Dollar
          Guthaben bei Anthropic. Auftrag und Material werden zur Verarbeitung an Anthropic (Claude) übermittelt; bitte
          keine personenbezogenen Daten mitgeben.
        </p>
        <div className="row">
          <button className="button" type="submit" disabled={!ready}>
            Auftrag starten
          </button>
        </div>
      </form>

      <h2>Aufträge</h2>
      {running && <AutoRefresh />}
      {jobs.length === 0 && <p className="muted">Noch keine Aufträge.</p>}
      {jobs.map((job) => {
        const own = drafts.filter((draft) => draft.import_id === job.id);
        return (
          <div key={job.id} className="card" style={{ marginBottom: "1rem" }}>
            <p className="small muted" style={{ margin: 0 }}>
              {date.format(new Date(job.created_at))}
              {job.source_name && ` · ${job.source_name}`}{" "}
              {job.status === "done" && <span className="badge ok">fertig</span>}
              {job.status === "error" && <span className="badge warn">Fehler</span>}
              {job.status === "running" &&
                (isStale(job) ? <span className="badge warn">abgebrochen</span> : <span className="badge">Claude arbeitet …</span>)}
            </p>
            <p style={{ whiteSpace: "pre-wrap" }}>{job.instruction}</p>
            {job.status === "error" && <p className="notice error">{job.note}</p>}
            {job.report && (
              <p className="notice" style={{ whiteSpace: "pre-wrap" }}>
                <strong>Bericht von Claude:</strong> {job.report}
              </p>
            )}
            {job.status === "done" &&
              (own.length === 0 ? (
                <p className="muted small">Keine Entwürfe angelegt (oder inzwischen gelöscht).</p>
              ) : (
                <ul>
                  {own.map((draft) => (
                    <li key={draft.id}>
                      <Link href={`/content/artikel/${draft.id}`}>{draft.title}</Link>{" "}
                      <span className={draft.status === "published" ? "badge ok" : "badge"}>
                        {draft.status === "published" ? "veröffentlicht" : "Entwurf"}
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
          </div>
        );
      })}
    </>
  );
}
