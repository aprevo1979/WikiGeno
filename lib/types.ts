export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string;
  position: number;
};

export type ArticleStatus = "draft" | "published";

export type ArticleSummary = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: ArticleStatus;
  updated_at: string;
  category: Pick<Category, "slug" | "name"> | null;
};

export type Article = ArticleSummary & {
  content: string;
  category_id: string | null;
};
