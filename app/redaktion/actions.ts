"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { slugify } from "@/lib/slug";
import { currentEditor, serverClient } from "@/lib/supabase/server";

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function refreshPublicPages(slug?: string) {
  revalidatePath("/");
  revalidatePath("/artikel");
  revalidatePath("/sitemap.xml");
  revalidatePath("/kategorie/[slug]", "page");
  if (slug) revalidatePath(`/wiki/${slug}`);
}

export async function login(form: FormData) {
  const email = text(form, "email");
  const password = text(form, "password");
  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/redaktion/login?fehler=anmeldung");
  redirect("/redaktion");
}

export async function logout() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function saveArticle(form: FormData) {
  const editor = await currentEditor();
  if (!editor) redirect("/redaktion/login");

  const id = text(form, "id");
  const title = text(form, "title");
  const slug = slugify(text(form, "slug") || title);
  const back = id ? `/redaktion/${id}` : "/redaktion/neu";

  if (!title || !slug) redirect(`${back}?fehler=titel`);

  const row = {
    title,
    slug,
    summary: text(form, "summary"),
    content: text(form, "content"),
    category_id: text(form, "category_id") || null,
    status: text(form, "status") === "published" ? "published" : "draft",
  };

  const previousSlug = text(form, "previous_slug");
  const query = id
    ? editor.supabase.from("articles").update(row).eq("id", id)
    : editor.supabase.from("articles").insert(row);
  const { error } = await query;

  if (error) {
    // 23505 = Adresse (slug) ist schon vergeben
    redirect(`${back}?fehler=${error.code === "23505" ? "adresse" : "speichern"}`);
  }

  refreshPublicPages(slug);
  if (previousSlug && previousSlug !== slug) revalidatePath(`/wiki/${previousSlug}`);
  redirect("/redaktion?meldung=gespeichert");
}

export async function deleteArticle(form: FormData) {
  const editor = await currentEditor();
  if (!editor) redirect("/redaktion/login");

  const id = text(form, "id");
  const slug = text(form, "slug");
  if (form.get("confirm") !== "on") redirect(`/redaktion/${id}?fehler=bestaetigen`);

  const { error } = await editor.supabase.from("articles").delete().eq("id", id);
  if (error) redirect(`/redaktion/${id}?fehler=loeschen`);

  refreshPublicPages(slug);
  redirect("/redaktion?meldung=geloescht");
}
