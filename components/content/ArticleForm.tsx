"use client";

import { useState, useTransition } from "react";
import { assist, saveArticle } from "@/lib/content/actions";
import { ASSIST_TASKS, type AssistTask } from "@/lib/content/prompts";

type Props = {
  article?: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    content: string;
    category_id: string | null;
    status: string;
  };
  categories: { id: string; name: string }[];
};

/** Formular für einen Artikel, mit Claude als Schreibhilfe. */
export function ArticleForm({ article, categories }: Props) {
  const [title, setTitle] = useState(article?.title ?? "");
  const [summary, setSummary] = useState(article?.summary ?? "");
  const [content, setContent] = useState(article?.content ?? "");

  const [task, setTask] = useState<AssistTask>("verbessern");
  const [instruction, setInstruction] = useState("");
  const [proposal, setProposal] = useState<{ task: AssistTask; text: string } | null>(null);
  const [assistError, setAssistError] = useState("");
  const [working, startAssist] = useTransition();

  function runAssist() {
    setAssistError("");
    setProposal(null);
    startAssist(async () => {
      const result = await assist({ task, instruction, title, content });
      if (result.ok) setProposal({ task, text: result.text });
      else setAssistError(result.error);
    });
  }

  function acceptProposal() {
    if (!proposal) return;
    if (proposal.task === "kurzfassung") setSummary(proposal.text);
    else setContent(proposal.text);
    setProposal(null);
  }

  return (
    <form className="form" action={saveArticle}>
      {article && <input type="hidden" name="id" value={article.id} />}

      <label>
        Titel
        <input type="text" name="title" required value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>

      <div className="field-grid">
        <label>
          Adresse (Slug)
          <span className="hint">Leer lassen: wird aus dem Titel gebildet.</span>
          <input type="text" name="slug" defaultValue={article?.slug ?? ""} />
        </label>
        <label>
          Kategorie
          <span className="hint">Ordnet den Artikel einem Thema zu.</span>
          <select name="category_id" defaultValue={article?.category_id ?? ""}>
            <option value="">(ohne)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <span className="hint">Entwürfe sind nur im Backend sichtbar.</span>
          <select name="status" defaultValue={article?.status ?? "draft"}>
            <option value="draft">Entwurf</option>
            <option value="published">Veröffentlicht</option>
          </select>
        </label>
      </div>

      <label>
        Kurzfassung
        <span className="hint">Ein bis zwei Sätze; erscheinen in Listen, in der Suche und über dem Artikel.</span>
        <textarea className="short" name="summary" value={summary} onChange={(e) => setSummary(e.target.value)} />
      </label>

      <label>
        Text (Markdown)
        <span className="hint">
          Abschnitte mit ## und ###. Verweise auf andere Artikel: [[Titel]] oder [[Titel|angezeigter Text]].
        </span>
        <textarea name="content" value={content} onChange={(e) => setContent(e.target.value)} />
      </label>

      <fieldset>
        <legend>KI-Assistent (Claude)</legend>
        <div className="row">
          <select value={task} onChange={(e) => setTask(e.target.value as AssistTask)} aria-label="Aufgabe" style={{ flex: "1 1 14rem", width: "auto" }}>
            {Object.entries(ASSIST_TASKS).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </select>
          <button className="button secondary" type="button" onClick={runAssist} disabled={working}>
            {working ? "Claude arbeitet …" : "Vorschlag erstellen"}
          </button>
        </div>
        {task === "frei" && (
          <label>
            Anweisung
            <span className="hint">Zum Beispiel: „Ergänze einen Abschnitt zur Kündigungsfrist nach § 65 GenG.“</span>
            <textarea className="short" value={instruction} onChange={(e) => setInstruction(e.target.value)} />
          </label>
        )}
        {working && <p className="muted small">Das dauert je nach Länge des Artikels bis zu einigen Minuten.</p>}
        {assistError && (
          <p className="notice error" role="alert">
            {assistError}
          </p>
        )}
        {proposal && (
          <>
            <label>
              Vorschlag
              <span className="hint">
                Bitte prüfen, vor allem Rechtsangaben. Erst „Übernehmen“ ersetzt{" "}
                {proposal.task === "kurzfassung" ? "die Kurzfassung" : "den Text"} oben; gespeichert wird danach mit
                „Speichern“.
              </span>
              <textarea
                className={proposal.task === "kurzfassung" ? "short" : undefined}
                value={proposal.text}
                onChange={(e) => setProposal({ task: proposal.task, text: e.target.value })}
              />
            </label>
            <div className="row">
              <button className="button" type="button" onClick={acceptProposal}>
                Übernehmen
              </button>
              <button className="button secondary" type="button" onClick={() => setProposal(null)}>
                Verwerfen
              </button>
            </div>
          </>
        )}
      </fieldset>

      <div className="row">
        <button className="button" type="submit">
          Speichern
        </button>
      </div>
    </form>
  );
}
