import Link from "next/link";
import type { Category } from "@/lib/types";
import { deleteArticle, saveArticle } from "./actions";

export type EditableArticle = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category_id: string | null;
  status: "draft" | "published";
};

const ERRORS: Record<string, string> = {
  titel: "Bitte einen Titel eingeben.",
  adresse: "Diese Adresse ist schon an einen anderen Artikel vergeben.",
  speichern: "Der Artikel konnte nicht gespeichert werden.",
  loeschen: "Der Artikel konnte nicht gelöscht werden.",
  bestaetigen: "Zum Löschen bitte das Häkchen setzen.",
};

export function ArticleForm({
  article,
  categories,
  error,
}: {
  article?: EditableArticle;
  categories: Category[];
  error?: string;
}) {
  return (
    <>
      {error && (
        <p className="notice error" role="alert">
          {ERRORS[error] ?? "Es ist ein Fehler aufgetreten."}
        </p>
      )}

      <form className="form" action={saveArticle}>
        <input type="hidden" name="id" defaultValue={article?.id ?? ""} />
        <input type="hidden" name="previous_slug" defaultValue={article?.slug ?? ""} />

        <label>
          Titel
          <input type="text" name="title" defaultValue={article?.title ?? ""} required maxLength={200} />
        </label>

        <label>
          Adresse
          <span className="hint">
            Der Teil hinter wikigeno.de/wiki/. Leer lassen, dann wird er aus dem Titel gebildet.
          </span>
          <input type="text" name="slug" defaultValue={article?.slug ?? ""} maxLength={200} />
        </label>

        <label>
          Kategorie
          <select name="category_id" defaultValue={article?.category_id ?? ""}>
            <option value="">Ohne Kategorie</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Kurzbeschreibung
          <span className="hint">Ein bis zwei Sätze. Erscheint in Listen, in der Suche und bei Suchmaschinen.</span>
          <input type="text" name="summary" defaultValue={article?.summary ?? ""} maxLength={400} />
        </label>

        <label>
          Text
          <span className="hint">
            Markdown: ## Überschrift, **fett**, - Aufzählung. Verweis auf einen anderen Artikel: [[Satzung]] oder
            [[Satzung|die Satzung]].
          </span>
          <textarea name="content" defaultValue={article?.content ?? ""} />
        </label>

        <label>
          Status
          <select name="status" defaultValue={article?.status ?? "draft"}>
            <option value="draft">Entwurf (nicht öffentlich)</option>
            <option value="published">Veröffentlicht</option>
          </select>
        </label>

        <div className="row">
          <button className="button" type="submit">
            Speichern
          </button>
          <Link className="button secondary" href="/redaktion">
            Abbrechen
          </Link>
          {article?.status === "published" && <Link href={`/wiki/${article.slug}`}>Artikel ansehen</Link>}
        </div>
      </form>

      {article && (
        <form className="form" action={deleteArticle} style={{ marginTop: "3rem" }}>
          <h2>Artikel löschen</h2>
          <input type="hidden" name="id" defaultValue={article.id} />
          <input type="hidden" name="slug" defaultValue={article.slug} />
          <label className="row" style={{ display: "flex", fontWeight: 400 }}>
            <input type="checkbox" name="confirm" required />
            Ja, diesen Artikel samt Versionsgeschichte endgültig löschen.
          </label>
          <div className="row">
            <button className="button danger" type="submit">
              Löschen
            </button>
          </div>
        </form>
      )}
    </>
  );
}
