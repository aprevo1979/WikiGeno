import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Category } from "@/lib/types";
import { ArticleForm, type EditableArticle } from "../ArticleForm";
import { requireEditor } from "../guard";

export const metadata: Metadata = { title: "Artikel bearbeiten", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ fehler?: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditArticlePage({ params, searchParams }: Props) {
  const { supabase } = await requireEditor();
  const { id } = await params;
  const { fehler } = await searchParams;
  if (!UUID.test(id)) notFound();

  const [{ data: article }, { data: categories }] = await Promise.all([
    supabase
      .from("articles")
      .select("id, slug, title, summary, content, category_id, status")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("categories").select("*").order("position"),
  ]);
  if (!article) notFound();

  return (
    <>
      <h1>Artikel bearbeiten</h1>
      <ArticleForm
        article={article as EditableArticle}
        categories={(categories ?? []) as Category[]}
        error={fehler}
      />
    </>
  );
}
