import { redirect } from "next/navigation";
import { supabaseConfigured } from "@/lib/site";
import { currentEditor } from "@/lib/supabase/server";

/** Lässt nur angemeldete Redaktionsmitglieder durch. In jeder Seite und jeder Aktion aufrufen. */
export async function requireEditor() {
  if (!supabaseConfigured) redirect("/content/login");
  const editor = await currentEditor();
  if (!editor) redirect("/content/login");
  return editor;
}

/** Lässt nur den Administrator durch. */
export async function requireAdmin() {
  const editor = await requireEditor();
  if (editor.profile.role !== "admin") redirect("/content?fehler=rechte");
  return editor;
}

/** Liest ein Textfeld aus einem Formular. */
export function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}
