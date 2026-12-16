import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Zugriff im Namen des angemeldeten Redaktionsmitglieds (Sitzung liegt in Cookies). */
export async function serverClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) => {
          try {
            for (const { name, value, options } of list) cookieStore.set(name, value, options);
          } catch {
            // In Server Components dürfen keine Cookies gesetzt werden;
            // die Sitzung wird dann in proxy.ts erneuert.
          }
        },
      },
    },
  );
}

/** Liefert den angemeldeten Benutzer, wenn er zur Redaktion gehört, sonst null. */
export async function currentEditor() {
  const supabase = await serverClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await supabase
    .from("editors")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  return row ? { supabase, user: data.user } : null;
}
