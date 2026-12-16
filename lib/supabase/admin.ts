import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Zugriff mit dem geheimen Schlüssel (umgeht die Zugriffsregeln der Datenbank).
// Nur auf dem Server und nur nach einer Rechteprüfung verwenden.

export const adminConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

let client: SupabaseClient | null = null;

export function adminClient(): SupabaseClient {
  if (!adminConfigured) {
    throw new Error("SUPABASE_SECRET_KEY ist nicht gesetzt.");
  }
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

/** Gibt es schon einen Administrator? Solange nicht, ist die Ersteinrichtung offen. */
export async function adminExists(): Promise<boolean> {
  const { count, error } = await adminClient()
    .from("profiles")
    .select("user_id", { count: "exact", head: true })
    .eq("role", "admin");
  if (error) throw new Error(`Datenbankfehler (Profile): ${error.message}`);
  return (count ?? 0) > 0;
}
