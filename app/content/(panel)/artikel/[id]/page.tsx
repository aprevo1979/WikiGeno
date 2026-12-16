import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleForm } from "@/components/content/ArticleForm";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { deleteArticle, restoreRevision } from "@/lib/content/actions";
import { requireEditor } from "@/lib/content/guard";
import { renderMarkdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Artikel bearbeiten" };

const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });

type Props = { params: Promise<{ id: string }>; searchParams: FlashParams };

export default async function EditArticlePage({ params, searchParams }: Props) {
  const [{ id }, flash] = await Promise.all([params, searchParams]);
  const { supabase, profile } = await requireEditor();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const [{ data: article }, { data: categories }, { data: revisions }] = await Promise.all([
    supabase.from("articles").select("id, slug, title, summary, content, category_id, status").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id, name").order("position"),
    supabase
      .from("article_revisions")
      .select("id, title, created_at")
      .eq("article_id", id)
      .order("created_at", { ascending: false })
      .limit(15),
  ]);
  if (!article) notFound();

  return (
    <>
      <div className="toolbar">
        <h1>Artikel bearbeiten</h1>
        {article.status === "published" && (
          <Link className="button secondary" href={`/wiki/${article.slug}`}>
            Auf der Website ansehen
          </Link>
        )}
      </div>
      <Flash params={flash} />
      <ArticleForm article={article} categories={categories ?? []} />

      <h2>Vorschau des gespeicherten Stands</h2>
      <details>
        <summary>Vorschau einblenden</summary>
        <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content).html }} />
      </details>

      <h2>Frühere Fassungen</h2>
      {(revisions ?? []).length === 0 ? (
        <p className="muted">Noch keine. Jede Änderung am Text legt hier die vorherige Fassung ab.</p>
      ) : (
        <table className="table">
          <tbody>
            {(revisions ?? []).map((r) => (
              <tr key={r.id}>
                <td>{date.format(new Date(r.created_at))}</td>
                <td>{r.title}</td>
                <td>
                  <form action={restoreRevision} className="inline-form">
                    <input type="hidden" name="id" value={article.id} />
                    <input type="hidden" name="revision_id" value={r.id} />
                    <button className="button small secondary" type="submit">
                      Wiederherstellen
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {profile.role === "admin" && (
        <>
          <h2>Löschen</h2>
          <p className="muted">Entfernt den Artikel mit allen früheren Fassungen. Das lässt sich nicht rückgängig machen.</p>
          <form action={deleteArticle}>
            <input type="hidden" name="id" value={article.id} />
            <label className="check" style={{ display: "flex", gap: "0.5rem", margin: "0.5rem 0" }}>
              <input type="checkbox" required /> Ja, diesen Artikel endgültig löschen
            </label>
            <button className="button danger" type="submit">
              Artikel löschen
            </button>
          </form>
        </>
      )}
    </>
  );
}
