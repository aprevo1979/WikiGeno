import { redirect } from "next/navigation";
import { supabaseConfigured } from "@/lib/site";
import { currentEditor, serverClient } from "@/lib/supabase/server";

/** Lässt nur angemeldete Redaktionsmitglieder durch. */
export async function requireEditor() {
  if (!supabaseConfigured) redirect("/redaktion/login");
  const editor = await currentEditor();
  if (editor) return editor;

  const supabase = await serverClient();
  const { data } = await supabase.auth.getUser();
  redirect(data.user ? "/redaktion/login?fehler=rechte" : "/redaktion/login");
}
