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

export type Role = "admin" | "editor";

export type Profile = {
  user_id: string;
  email: string;
  display_name: string;
  role: Role;
  active: boolean;
  created_at: string;
};

/** Liefert das angemeldete, aktive Redaktionsmitglied, sonst null. */
export async function currentEditor() {
  const supabase = await serverClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("user_id, email, display_name, role, active, created_at")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!profile || !profile.active) return null;
  return { supabase, user: data.user, profile: profile as Profile };
}
