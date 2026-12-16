"use server";

import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { askClaude, ClaudeError, claudeConfigured } from "@/lib/claude";
import { normalizeSettings } from "@/lib/design";
import { supabaseConfigured } from "@/lib/site";
import { slugify } from "@/lib/slug";
import { adminClient, adminConfigured, adminExists } from "@/lib/supabase/admin";
import { currentEditor, serverClient } from "@/lib/supabase/server";
import { field, requireAdmin, requireEditor } from "./guard";
import {
  ASSIST_TASKS,
  IMPORT_MODES,
  assistSystemPrompt,
  importSystemPrompt,
  parseImportResult,
  type AssistTask,
  type ImportMode,
} from "./prompts";

// Jede Aktion prüft die Rechte selbst: Server-Aktionen sind von außen
// aufrufbar, auch wenn die Seite dazu nicht angezeigt wird.

const MIN_PASSWORD = 12;
const MAX_PDF_BYTES = 20 * 1024 * 1024;
const MAX_FONT_BYTES = 1.5 * 1024 * 1024;

function to(path: string, kind: "ok" | "fehler", message: string): never {
  redirect(`${path}?${kind}=${encodeURIComponent(message)}`);
}

/** Leert den Zwischenspeicher der öffentlichen Seiten. */
function refreshSite() {
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------------------
// Anmeldung
// ---------------------------------------------------------------------------

export async function login(form: FormData) {
  if (!supabaseConfigured) to("/content/login", "fehler", "Die Datenbank ist noch nicht verbunden.");
  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: field(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) to("/content/login", "fehler", "E-Mail-Adresse oder Passwort stimmen nicht.");

  if (!(await currentEditor())) {
    await supabase.auth.signOut();
    to("/content/login", "fehler", "Dieses Konto ist für das Backend nicht freigeschaltet.");
  }
  redirect("/content");
}

export async function logout() {
  if (supabaseConfigured) {
    const supabase = await serverClient();
    await supabase.auth.signOut();
  }
  redirect("/content/login");
}

function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Legt einmalig das Administratorkonto an. Geschützt durch den Einrichtungscode. */
export async function setupAdmin(form: FormData) {
  const path = "/content/einrichten";
  const code = process.env.CONTENT_SETUP_CODE ?? "";
  if (!adminConfigured || !code) to(path, "fehler", "Die Einrichtung ist auf dem Server noch nicht freigeschaltet.");
  if (await adminExists()) redirect("/content/login");
  if (!sameText(field(form, "code"), code)) to(path, "fehler", "Der Einrichtungscode stimmt nicht.");

  const email = field(form, "email").toLowerCase();
  const name = field(form, "name");
  const password = String(form.get("password") ?? "");
  if (!email || !name) to(path, "fehler", "Bitte Name und E-Mail-Adresse angeben.");
  if (password.length < MIN_PASSWORD) to(path, "fehler", `Das Passwort braucht mindestens ${MIN_PASSWORD} Zeichen.`);
  if (password !== String(form.get("password2") ?? "")) to(path, "fehler", "Die beiden Passwörter stimmen nicht überein.");

  const admin = adminClient();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) to(path, "fehler", `Das Konto konnte nicht angelegt werden: ${error?.message ?? "unbekannt"}`);

  const { error: profileError } = await admin
    .from("profiles")
    .insert({ user_id: data.user.id, email, display_name: name, role: "admin" });
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id);
    to(path, "fehler", `Das Profil konnte nicht angelegt werden: ${profileError.message}`);
  }
  to("/content/login", "ok", "Administratorkonto angelegt. Bitte jetzt anmelden.");
}

export async function changeOwnPassword(form: FormData) {
  const { supabase } = await requireEditor();
  const path = "/content/konto";
  const password = String(form.get("password") ?? "");
  if (password.length < MIN_PASSWORD) to(path, "fehler", `Das Passwort braucht mindestens ${MIN_PASSWORD} Zeichen.`);
  if (password !== String(form.get("password2") ?? "")) to(path, "fehler", "Die beiden Passwörter stimmen nicht überein.");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) to(path, "fehler", `Das Passwort konnte nicht geändert werden: ${error.message}`);
  to(path, "ok", "Passwort geändert.");
}

// ---------------------------------------------------------------------------
// Benutzerverwaltung (nur Administrator)
// ---------------------------------------------------------------------------

const USERS = "/content/benutzer";

export async function createUser(form: FormData) {
  await requireAdmin();
  if (!adminConfigured) to(USERS, "fehler", "SUPABASE_SECRET_KEY fehlt auf dem Server.");

  const email = field(form, "email").toLowerCase();
  const name = field(form, "name");
  const role = field(form, "role") === "admin" ? "admin" : "editor";
  const password = String(form.get("password") ?? "");
  if (!email || !name) to(USERS, "fehler", "Bitte Name und E-Mail-Adresse angeben.");
  if (password.length < MIN_PASSWORD) to(USERS, "fehler", `Das Startpasswort braucht mindestens ${MIN_PASSWORD} Zeichen.`);

  const admin = adminClient();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) to(USERS, "fehler", `Das Konto konnte nicht angelegt werden: ${error?.message ?? "unbekannt"}`);

  const { error: profileError } = await admin
    .from("profiles")
    .insert({ user_id: data.user.id, email, display_name: name, role });
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id);
    to(USERS, "fehler", `Das Profil konnte nicht angelegt werden: ${profileError.message}`);
  }
  to(USERS, "ok", `${name} wurde angelegt.`);
}

/** Verhindert, dass der Administrator sich selbst aussperrt. */
async function otherUser(form: FormData) {
  const { user } = await requireAdmin();
  if (!adminConfigured) to(USERS, "fehler", "SUPABASE_SECRET_KEY fehlt auf dem Server.");
  const id = field(form, "user_id");
  if (!id) to(USERS, "fehler", "Benutzer nicht gefunden.");
  if (id === user.id) to(USERS, "fehler", "Das eigene Konto lässt sich hier nicht ändern.");
  return id;
}

export async function updateUser(form: FormData) {
  const id = await otherUser(form);
  const role = field(form, "role") === "admin" ? "admin" : "editor";
  const active = form.get("active") === "on";
  const { error } = await adminClient().from("profiles").update({ role, active }).eq("user_id", id);
  if (error) to(USERS, "fehler", `Die Änderung wurde nicht gespeichert: ${error.message}`);
  to(USERS, "ok", "Benutzer geändert.");
}

export async function resetUserPassword(form: FormData) {
  const id = await otherUser(form);
  const password = String(form.get("password") ?? "");
  if (password.length < MIN_PASSWORD) to(USERS, "fehler", `Das Passwort braucht mindestens ${MIN_PASSWORD} Zeichen.`);
  const { error } = await adminClient().auth.admin.updateUserById(id, { password });
  if (error) to(USERS, "fehler", `Das Passwort wurde nicht geändert: ${error.message}`);
  to(USERS, "ok", "Neues Passwort gesetzt.");
}

export async function deleteUser(form: FormData) {
  const id = await otherUser(form);
  // Das Profil hängt am Konto und wird mit gelöscht.
  const { error } = await adminClient().auth.admin.deleteUser(id);
  if (error) to(USERS, "fehler", `Der Benutzer wurde nicht gelöscht: ${error.message}`);
  to(USERS, "ok", "Benutzer gelöscht.");
}

// ---------------------------------------------------------------------------
// Artikel
// ---------------------------------------------------------------------------

export async function saveArticle(form: FormData) {
  const { supabase, user } = await requireEditor();
  const id = field(form, "id");
  const back = id ? `/content/artikel/${id}` : "/content/artikel/neu";

  const title = field(form, "title");
  if (!title) to(back, "fehler", "Bitte einen Titel angeben.");
  const slug = slugify(field(form, "slug") || title);
  if (!slug) to(back, "fehler", "Aus dem Titel lässt sich keine Adresse bilden.");

  const row = {
    title,
    slug,
    summary: field(form, "summary"),
    content: String(form.get("content") ?? ""),
    category_id: field(form, "category_id") || null,
    status: field(form, "status") === "published" ? "published" : "draft",
    updated_by: user.id,
  };

  if (id) {
    const { error } = await supabase.from("articles").update(row).eq("id", id);
    if (error) to(back, "fehler", saveError(error));
    refreshSite();
    to(back, "ok", "Gespeichert.");
  }

  const { data, error } = await supabase.from("articles").insert(row).select("id").single();
  if (error) to(back, "fehler", saveError(error));
  refreshSite();
  to(`/content/artikel/${data.id}`, "ok", "Artikel angelegt.");
}

function saveError(error: { code?: string; message: string }): string {
  return error.code === "23505"
    ? "Diese Adresse (Slug) ist schon vergeben. Bitte eine andere wählen."
    : `Nicht gespeichert: ${error.message}`;
}

export async function deleteArticle(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = field(form, "id");
  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) to(`/content/artikel/${id}`, "fehler", `Nicht gelöscht: ${error.message}`);
  refreshSite();
  to("/content/artikel", "ok", "Artikel gelöscht.");
}

export async function restoreRevision(form: FormData) {
  const { supabase, user } = await requireEditor();
  const id = field(form, "id");
  const back = `/content/artikel/${id}`;
  const { data: revision } = await supabase
    .from("article_revisions")
    .select("title, summary, content")
    .eq("id", field(form, "revision_id"))
    .eq("article_id", id)
    .maybeSingle();
  if (!revision) to(back, "fehler", "Diese Fassung gibt es nicht mehr.");
  const { error } = await supabase
    .from("articles")
    .update({ ...revision, updated_by: user.id })
    .eq("id", id);
  if (error) to(back, "fehler", `Nicht wiederhergestellt: ${error.message}`);
  refreshSite();
  to(back, "ok", "Frühere Fassung wiederhergestellt.");
}

// ---------------------------------------------------------------------------
// Kategorien (nur Administrator)
// ---------------------------------------------------------------------------

const CATEGORIES = "/content/kategorien";

export async function saveCategory(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = field(form, "id");
  const name = field(form, "name");
  if (!name) to(CATEGORIES, "fehler", "Bitte einen Namen angeben.");
  const row = {
    name,
    slug: slugify(field(form, "slug") || name),
    description: field(form, "description"),
    position: Number.parseInt(field(form, "position"), 10) || 0,
  };
  const { error } = id
    ? await supabase.from("categories").update(row).eq("id", id)
    : await supabase.from("categories").insert(row);
  if (error) to(CATEGORIES, "fehler", saveError(error));
  refreshSite();
  to(CATEGORIES, "ok", "Kategorie gespeichert.");
}

export async function deleteCategory(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("categories").delete().eq("id", field(form, "id"));
  if (error) to(CATEGORIES, "fehler", `Nicht gelöscht: ${error.message}`);
  refreshSite();
  to(CATEGORIES, "ok", "Kategorie gelöscht. Ihre Artikel sind jetzt ohne Kategorie.");
}

// ---------------------------------------------------------------------------
// Designsystem (nur Administrator)
// ---------------------------------------------------------------------------

const DESIGN = "/content/design";

export async function saveDesign(form: FormData) {
  const { supabase } = await requireAdmin();
  const colors: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (key.startsWith("color_") && typeof value === "string") colors[key.slice(6)] = value;
  }
  // normalizeSettings lässt nur gültige Werte durch und ergänzt fehlende.
  const settings = normalizeSettings({
    siteName: field(form, "siteName"),
    tagline: field(form, "tagline"),
    footerNote: field(form, "footerNote"),
    colors,
    fontBody: field(form, "fontBody"),
    fontHeading: field(form, "fontHeading"),
    fontSize: field(form, "fontSize"),
    lineHeight: field(form, "lineHeight"),
    contentWidth: field(form, "contentWidth"),
    radius: field(form, "radius"),
    showSidebar: form.get("showSidebar") === "on",
  });
  const { error } = await supabase
    .from("site_settings")
    .update({ data: settings, updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) to(DESIGN, "fehler", `Nicht gespeichert: ${error.message}`);
  refreshSite();
  to(DESIGN, "ok", "Design gespeichert. Die Website zeigt es ab sofort.");
}

export async function resetDesign() {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("site_settings")
    .update({ data: {}, updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) to(DESIGN, "fehler", `Nicht zurückgesetzt: ${error.message}`);
  refreshSite();
  to(DESIGN, "ok", "Design auf den Wikipedia-Standard zurückgesetzt.");
}

export async function uploadFont(form: FormData) {
  const { supabase } = await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) to(DESIGN, "fehler", "Bitte eine Schriftdatei auswählen.");
  if (file.size > MAX_FONT_BYTES) to(DESIGN, "fehler", "Die Schriftdatei ist größer als 1,5 MB.");

  const bytes = Buffer.from(await file.arrayBuffer());
  // WOFF2-Dateien beginnen mit der Kennung "wOF2".
  if (bytes.subarray(0, 4).toString("latin1") !== "wOF2") {
    to(DESIGN, "fehler", "Bitte eine Schrift im Format WOFF2 hochladen (Dateiendung .woff2).");
  }
  const name = (field(form, "name") || file.name.replace(/\.woff2$/i, "")).slice(0, 80);
  const { error } = await supabase.from("fonts").insert({ name, data: bytes.toString("base64") });
  if (error) to(DESIGN, "fehler", `Nicht gespeichert: ${error.message}`);
  to(DESIGN, "ok", `Schrift „${name}“ hochgeladen. Sie steht jetzt in der Auswahl.`);
}

export async function deleteFont(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("fonts").delete().eq("id", field(form, "id"));
  if (error) to(DESIGN, "fehler", `Nicht gelöscht: ${error.message}`);
  refreshSite();
  to(DESIGN, "ok", "Schrift gelöscht.");
}

// ---------------------------------------------------------------------------
// KI: Import und Schreibhilfe
// ---------------------------------------------------------------------------

const IMPORT = "/content/import";

async function claudeContext() {
  const admin = adminClient();
  const [{ data: categories }, { data: articles }] = await Promise.all([
    admin.from("categories").select("id, slug, name").order("position"),
    admin.from("articles").select("title").order("title").limit(500),
  ]);
  return {
    categories: (categories ?? []) as { id: string; slug: string; name: string }[],
    articleTitles: (articles ?? []).map((a) => a.title as string),
  };
}

/** Findet eine freie Adresse: titel, titel-2, titel-3 … */
async function freeSlug(title: string): Promise<string> {
  const base = slugify(title) || "import";
  const { data } = await adminClient().from("articles").select("slug").like("slug", `${base}%`);
  const taken = new Set((data ?? []).map((row) => row.slug as string));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n += 1) {
    if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
  }
}

/**
 * Nimmt ein PDF oder einen Text entgegen und lässt Claude daraus im Hintergrund
 * einen Artikelentwurf erstellen. Der Entwurf wird nie automatisch veröffentlicht.
 */
export async function startImport(form: FormData) {
  const { user } = await requireEditor();
  if (!adminConfigured) to(IMPORT, "fehler", "SUPABASE_SECRET_KEY fehlt auf dem Server.");
  if (!claudeConfigured) to(IMPORT, "fehler", "ANTHROPIC_API_KEY fehlt auf dem Server.");

  const mode: ImportMode = field(form, "mode") in IMPORT_MODES ? (field(form, "mode") as ImportMode) : "transcribe";
  const hint = field(form, "hint").slice(0, 1000);
  const file = form.get("file");
  const pasted = String(form.get("text") ?? "").trim();

  let kind: "pdf" | "text";
  let sourceName: string;
  let pdfBase64 = "";
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_PDF_BYTES) to(IMPORT, "fehler", "Das PDF ist größer als 20 MB. Bitte teilen.");
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.subarray(0, 5).toString("latin1") !== "%PDF-") to(IMPORT, "fehler", "Die Datei ist kein PDF.");
    kind = "pdf";
    sourceName = file.name.slice(0, 200);
    pdfBase64 = bytes.toString("base64");
  } else if (pasted) {
    kind = "text";
    sourceName = field(form, "source") || "Eingefügter Text";
  } else {
    to(IMPORT, "fehler", "Bitte ein PDF auswählen oder einen Text einfügen.");
  }

  const admin = adminClient();
  const { data: job, error } = await admin
    .from("imports")
    .insert({ kind, mode, source_name: sourceName, created_by: user.id })
    .select("id")
    .single();
  if (error) to(IMPORT, "fehler", `Der Import konnte nicht gestartet werden: ${error.message}`);

  // Die Verarbeitung dauert bei langen Dokumenten Minuten. Sie läuft nach der
  // Antwort weiter; die Seite zeigt den Stand an.
  after(async () => {
    const finish = (values: Record<string, unknown>) =>
      admin
        .from("imports")
        .update({ ...values, finished_at: new Date().toISOString() })
        .eq("id", job.id);
    try {
      const context = await claudeContext();
      const instruction = hint ? `Hinweis der Redaktion: ${hint}` : "Bitte bearbeite dieses Dokument.";
      const text = await askClaude({
        system: importSystemPrompt(mode, context),
        effort: mode === "article" ? "high" : "medium",
        content:
          kind === "pdf"
            ? [
                { type: "document", source: { type: "base64", media_type: "application/pdf", data: pdfBase64 } },
                { type: "text", text: instruction },
              ]
            : [{ type: "text", text: `${instruction}\n\n<dokument>\n${pasted}\n</dokument>` }],
      });

      const result = parseImportResult(text, sourceName.replace(/\.pdf$/i, ""));
      const category =
        context.categories.find((c) => c.slug === result.categorySlug) ??
        (mode === "transcribe" ? context.categories.find((c) => c.slug === "gesetze-und-texte") : undefined);
      const { data: article, error: insertError } = await admin
        .from("articles")
        .insert({
          title: result.title,
          slug: await freeSlug(result.title),
          summary: result.summary,
          content: result.content,
          category_id: category?.id ?? null,
          status: "draft",
          updated_by: user.id,
        })
        .select("id")
        .single();
      if (insertError) throw new Error(`Der Entwurf konnte nicht gespeichert werden: ${insertError.message}`);
      await finish({ status: "done", article_id: article.id });
    } catch (error) {
      if (!(error instanceof ClaudeError)) console.error("Import fehlgeschlagen:", error);
      await finish({ status: "error", note: error instanceof Error ? error.message.slice(0, 500) : "Unbekannter Fehler" });
    }
  });

  to(IMPORT, "ok", "Import gestartet. Der Entwurf erscheint unten, sobald Claude fertig ist.");
}

export type AssistResult = { ok: true; text: string } | { ok: false; error: string };

/** Schreibhilfe im Editor: bearbeitet den aktuellen Text nach einer Anweisung. */
export async function assist(input: {
  task: string;
  instruction: string;
  title: string;
  content: string;
}): Promise<AssistResult> {
  await requireEditor();
  if (!adminConfigured || !claudeConfigured) {
    return { ok: false, error: "Der KI-Assistent ist auf dem Server noch nicht eingerichtet." };
  }
  const task: AssistTask = input.task in ASSIST_TASKS ? (input.task as AssistTask) : "frei";
  const instruction = (task === "frei" ? input.instruction : ASSIST_TASKS[task].instruction).trim().slice(0, 2000);
  if (!instruction) return { ok: false, error: "Bitte eine Anweisung eingeben." };

  try {
    const text = await askClaude({
      system: assistSystemPrompt(await claudeContext()),
      content: [
        {
          type: "text",
          text: `Titel des Artikels: ${input.title || "(noch ohne Titel)"}\n\n<artikel>\n${input.content}\n</artikel>\n\nAnweisung: ${instruction}`,
        },
      ],
    });
    return { ok: true, text };
  } catch (error) {
    if (error instanceof ClaudeError) return { ok: false, error: error.message };
    console.error("Schreibhilfe fehlgeschlagen:", error);
    return { ok: false, error: "Die Anfrage an Claude ist fehlgeschlagen." };
  }
}
