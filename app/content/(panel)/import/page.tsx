import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/content/AutoRefresh";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { claudeConfigured } from "@/lib/claude";
import { startImport } from "@/lib/content/actions";
import { requireEditor } from "@/lib/content/guard";
import { IMPORT_MODES } from "@/lib/content/prompts";
import { adminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "KI-Import" };

const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });

// Läuft ein Import länger als das, ist er vermutlich durch einen Neustart des Servers abgebrochen.
const STALE_MS = 30 * 60 * 1000;

type Job = {
  id: string;
  kind: string;
  mode: keyof typeof IMPORT_MODES;
  source_name: string;
  status: "running" | "done" | "error";
  note: string;
  article_id: string | null;
  created_at: string;
};

export default async function ImportPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const { supabase } = await requireEditor();
  const { data } = await supabase
    .from("imports")
    .select("id, kind, mode, source_name, status, note, article_id, created_at")
    .in("kind", ["pdf", "text"])
    .order("created_at", { ascending: false })
    .limit(20);
  const jobs = (data ?? []) as Job[];
  const isStale = (job: Job) => job.status === "running" && Date.now() - new Date(job.created_at).getTime() > STALE_MS;
  const running = jobs.some((job) => job.status === "running" && !isStale(job));
  const ready = adminConfigured && claudeConfigured;

  return (
    <>
      <h1>KI-Import</h1>
      <p>
        Claude liest ein PDF oder einen eingefügten Text und legt daraus einen <strong>Entwurf</strong> an. Veröffentlicht
        wird erst, wenn jemand aus der Redaktion den Entwurf geprüft und freigegeben hat.
      </p>
      <Flash params={params} />
      {!ready && (
        <p className="notice error">
          Der Import braucht auf dem Server die Umgebungsvariablen <code>SUPABASE_SECRET_KEY</code> und{" "}
          <code>ANTHROPIC_API_KEY</code>.
        </p>
      )}

      <form className="form" action={startImport}>
        <label>
          Was soll Claude tun?
          <select name="mode" defaultValue="transcribe">
            {Object.entries(IMPORT_MODES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          PDF-Datei
          <span className="hint">Bis 20 MB und 600 Seiten, auch gescannte Dokumente.</span>
          <input type="file" name="file" accept="application/pdf,.pdf" />
        </label>
        <label>
          oder Text einfügen
          <span className="hint">Zum Beispiel ein Gesetzestext oder ein Textbaustein. Wird nur verwendet, wenn kein PDF gewählt ist.</span>
          <textarea className="short" name="text" />
        </label>
        <div className="field-grid">
          <label>
            Bezeichnung der Quelle
            <span className="hint">Nur für eingefügten Text, zum Wiederfinden in der Liste.</span>
            <input type="text" name="source" />
          </label>
          <label>
            Hinweis an Claude (optional)
            <span className="hint">Zum Beispiel: „Nur die §§ 1 bis 16 übernehmen.“</span>
            <input type="text" name="hint" />
          </label>
        </div>
        <p className="muted small">
          Bitte nur Dokumente hochladen, die auf WikiGeno veröffentlicht werden dürfen, und keine Unterlagen mit
          personenbezogenen Daten. Die Inhalte werden zur Verarbeitung an Anthropic (Claude) übermittelt.
        </p>
        <div className="row">
          <button className="button" type="submit" disabled={!ready}>
            Import starten
          </button>
        </div>
      </form>

      <h2>Importe</h2>
      {running && <AutoRefresh />}
      {jobs.length === 0 ? (
        <p className="muted">Noch keine Importe.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Quelle</th>
              <th>Auftrag</th>
              <th>Gestartet</th>
              <th>Stand</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.source_name}</td>
                <td>{job.mode === "article" ? "Artikel verfassen" : "Wortgetreu übernehmen"}</td>
                <td>{date.format(new Date(job.created_at))}</td>
                <td>
                  {job.status === "done" && job.article_id && (
                    <Link href={`/content/artikel/${job.article_id}`}>Entwurf öffnen</Link>
                  )}
                  {job.status === "done" && !job.article_id && <span className="muted">Entwurf gelöscht</span>}
                  {job.status === "error" && <span className="badge warn">Fehler</span>}
                  {job.status === "error" && <div className="small">{job.note}</div>}
                  {job.status === "running" &&
                    (isStale(job) ? <span className="badge warn">abgebrochen</span> : <span className="badge">Claude arbeitet …</span>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
