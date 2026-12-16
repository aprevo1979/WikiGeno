import seed from "@/content/seed.json";
import { publicClient } from "./supabase/public";
import { supabaseConfigured } from "./site";
import type { Article, ArticleSummary, Category } from "./types";

// Solange kein Supabase-Projekt eingetragen ist, liefert die App die
// Startartikel aus content/seed.json. So lässt sie sich lokal ansehen.

const SEED_DATE = "2026-12-16T00:00:00.000Z";

const seedCategories: Category[] = seed.categories.map((c) => ({ id: c.slug, ...c }));

const seedArticles: Article[] = seed.articles.map((a) => {
  const category = seedCategories.find((c) => c.slug === a.category) ?? null;
  return {
    id: a.slug,
    slug: a.slug,
    title: a.title,
    summary: a.summary,
    content: a.content,
    status: "published",
    updated_at: SEED_DATE,
    category_id: category?.id ?? null,
    category: category ? { slug: category.slug, name: category.name } : null,
  };
});

const SUMMARY_COLUMNS = "id, slug, title, summary, status, updated_at, category:categories(slug, name)";
const ARTICLE_COLUMNS = `${SUMMARY_COLUMNS}, content, category_id`;

function toSummary(a: Article): ArticleSummary {
  const { content: _content, category_id: _categoryId, ...rest } = a;
  return rest;
}

function fail(context: string, message: string): never {
  throw new Error(`Datenbankfehler (${context}): ${message}`);
}

export async function getCategories(): Promise<Category[]> {
  if (!supabaseConfigured) return seedCategories;
  const { data, error } = await publicClient().from("categories").select("*").order("position");
  if (error) fail("Kategorien", error.message);
  return data as Category[];
}

export async function getArticles(): Promise<ArticleSummary[]> {
  if (!supabaseConfigured) {
    return seedArticles.map(toSummary).sort((a, b) => a.title.localeCompare(b.title, "de"));
  }
  const { data, error } = await publicClient()
    .from("articles")
    .select(SUMMARY_COLUMNS)
    .eq("status", "published")
    .order("title");
  if (error) fail("Artikelliste", error.message);
  return data as unknown as ArticleSummary[];
}

export async function getRecentArticles(limit: number): Promise<ArticleSummary[]> {
  if (!supabaseConfigured) return seedArticles.slice(0, limit).map(toSummary);
  const { data, error } = await publicClient()
    .from("articles")
    .select(SUMMARY_COLUMNS)
    .eq("status", "published")
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) fail("Neue Artikel", error.message);
  return data as unknown as ArticleSummary[];
}

export async function getArticle(slug: string): Promise<Article | null> {
  if (!supabaseConfigured) return seedArticles.find((a) => a.slug === slug) ?? null;
  const { data, error } = await publicClient()
    .from("articles")
    .select(ARTICLE_COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) fail("Artikel", error.message);
  return (data as unknown as Article) ?? null;
}

export async function getCategoryWithArticles(
  slug: string,
): Promise<{ category: Category; articles: ArticleSummary[] } | null> {
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  const articles = (await getArticles()).filter((a) => a.category?.slug === slug);
  return { category, articles };
}

export async function searchArticles(query: string): Promise<ArticleSummary[]> {
  const q = query.trim().slice(0, 200);
  if (!q) return [];

  if (!supabaseConfigured) {
    const needle = q.toLowerCase();
    return seedArticles
      .filter((a) => `${a.title} ${a.summary} ${a.content}`.toLowerCase().includes(needle))
      .map(toSummary);
  }

  const supabase = publicClient();
  const { data, error } = await supabase
    .from("articles")
    .select(SUMMARY_COLUMNS)
    .eq("status", "published")
    .textSearch("fts", q, { type: "websearch", config: "german" })
    .limit(50);
  if (error) fail("Suche", error.message);
  if (data.length > 0) return data as unknown as ArticleSummary[];

  // Kein Volltext-Treffer: Wortanfänge im Titel versuchen (z. B. "Vorst").
  const pattern = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
  const { data: byTitle, error: titleError } = await supabase
    .from("articles")
    .select(SUMMARY_COLUMNS)
    .eq("status", "published")
    .ilike("title", pattern)
    .limit(50);
  if (titleError) fail("Suche", titleError.message);
  return byTitle as unknown as ArticleSummary[];
}
