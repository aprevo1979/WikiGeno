import type { Metadata } from "next";
import type { Category } from "@/lib/types";
import { ArticleForm } from "../ArticleForm";
import { requireEditor } from "../guard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Neuer Artikel", robots: { index: false } };

type Props = { searchParams: Promise<{ fehler?: string }> };

export default async function NewArticlePage({ searchParams }: Props) {
  const { supabase } = await requireEditor();
  const { fehler } = await searchParams;
  const { data } = await supabase.from("categories").select("*").order("position");

  return (
    <>
      <h1>Neuer Artikel</h1>
      <ArticleForm categories={(data ?? []) as Category[]} error={fehler} />
    </>
  );
}
