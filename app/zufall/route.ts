import { redirect } from "next/navigation";
import { getArticles } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Leitet auf einen zufällig gewählten Artikel weiter. */
export async function GET() {
  const articles = await getArticles();
  if (articles.length === 0) redirect("/");
  const pick = articles[Math.floor(Math.random() * articles.length)];
  redirect(`/wiki/${pick.slug}`);
}
