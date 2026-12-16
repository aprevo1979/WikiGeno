"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { bulkDelete, bulkSetStatus } from "@/lib/content/actions";

export type ArticleRow = {
  id: string;
  title: string;
  category: string;
  published: boolean;
  changed: string;
};

/** Artikelliste mit Auswahlkästchen und Massenfunktion. */
export function ArticleTable({ rows, filter, canDelete }: { rows: ArticleRow[]; filter: string; canDelete: boolean }) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const all = useRef<HTMLInputElement>(null);

  // Nach dem Filtern oder einer Massenaktion nur behalten, was noch in der Liste steht.
  useEffect(() => {
    const present = new Set(rows.map((row) => row.id));
    setPicked((old) => new Set([...old].filter((id) => present.has(id))));
  }, [rows]);

  const count = picked.size;
  const allPicked = rows.length > 0 && count === rows.length;
  useEffect(() => {
    if (all.current) all.current.indeterminate = count > 0 && !allPicked;
  }, [count, allPicked]);

  const toggle = (id: string) =>
    setPicked((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const drafts = rows.filter((row) => picked.has(row.id) && !row.published).length;
  const published = count - drafts;

  return (
    <form action={bulkSetStatus}>
      <input type="hidden" name="filter" value={filter} />
      <div className="bulkbar">
        <span className="small muted" aria-live="polite">
          {count === 0 ? "Keine Artikel markiert" : `${count} von ${rows.length} markiert`}
        </span>
        <button className="button small" type="submit" name="intent" value="publish" disabled={drafts === 0}>
          Veröffentlichen{drafts > 0 ? ` (${drafts})` : ""}
        </button>
        <button className="button secondary small" type="submit" name="intent" value="draft" disabled={published === 0}>
          Auf Entwurf zurücksetzen{published > 0 ? ` (${published})` : ""}
        </button>
        {canDelete && (
          <button
            className="button danger small"
            type="submit"
            formAction={bulkDelete}
            disabled={count === 0}
            onClick={(event) => {
              const text =
                `${count} Artikel endgültig löschen?` +
                (published > 0 ? ` Davon ${published === 1 ? "ist 1" : `sind ${published}`} veröffentlicht.` : "") +
                " Die Artikel und ihre früheren Fassungen lassen sich nicht wiederherstellen.";
              if (!window.confirm(text)) event.preventDefault();
            }}
          >
            Löschen{count > 0 ? ` (${count})` : ""}
          </button>
        )}
      </div>
      <table className="table">
        <thead>
          <tr>
            <th className="pick">
              <input
                ref={all}
                type="checkbox"
                aria-label="Alle Artikel markieren"
                title="Alle markieren"
                checked={allPicked}
                disabled={rows.length === 0}
                onChange={() => setPicked(allPicked ? new Set() : new Set(rows.map((row) => row.id)))}
              />
            </th>
            <th>Titel</th>
            <th>Kategorie</th>
            <th>Status</th>
            <th>Geändert</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={picked.has(row.id) ? "picked" : undefined}>
              <td className="pick">
                <input
                  type="checkbox"
                  name="ids"
                  value={row.id}
                  aria-label={`${row.title} markieren`}
                  checked={picked.has(row.id)}
                  onChange={() => toggle(row.id)}
                />
              </td>
              <td>
                <Link href={`/content/artikel/${row.id}`}>{row.title}</Link>
              </td>
              <td>{row.category}</td>
              <td>
                <span className={row.published ? "badge ok" : "badge"}>{row.published ? "veröffentlicht" : "Entwurf"}</span>
              </td>
              <td style={{ whiteSpace: "nowrap" }}>{row.changed}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="muted">Keine Artikel in dieser Ansicht.</p>}
    </form>
  );
}
