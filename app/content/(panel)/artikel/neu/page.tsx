import type { Metadata } from "next";
import { ArticleForm } from "@/components/content/ArticleForm";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { requireEditor } from "@/lib/content/guard";

export const metadata: Metadata = { title: "Neuer Artikel" };

export default async function NewArticlePage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const { supabase } = await requireEditor();
  const { data: categories } = await supabase.from("categories").select("id, name").order("position");

  return (
    <>
      <h1>Neuer Artikel</h1>
      <Flash params={params} />
      <ArticleForm categories={categories ?? []} />
    </>
  );
}
