import { DEFAULT_SETTINGS, normalizeSettings, type DesignSettings } from "./design";
import { supabaseConfigured } from "./site";
import { publicClient } from "./supabase/public";

export * from "./design";

export type FontFile = { id: string; name: string };

export async function getSettings(): Promise<DesignSettings> {
  if (!supabaseConfigured) return DEFAULT_SETTINGS;
  const { data, error } = await publicClient().from("site_settings").select("data").eq("id", 1).maybeSingle();
  // Fehlt die Tabelle noch oder ist die Datenbank kurz nicht erreichbar,
  // soll die Website trotzdem im Standarddesign erscheinen.
  if (error || !data) return DEFAULT_SETTINGS;
  return normalizeSettings(data.data);
}

/** Hochgeladene Schriftarten (ohne die Dateiinhalte). */
export async function getFonts(): Promise<FontFile[]> {
  if (!supabaseConfigured) return [];
  const { data, error } = await publicClient().from("fonts").select("id, name").order("name");
  return error || !data ? [] : (data as FontFile[]);
}
