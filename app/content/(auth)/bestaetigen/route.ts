import { NextResponse, type NextRequest } from "next/server";
import { SITE, supabaseConfigured } from "@/lib/site";
import { currentEditor, serverClient } from "@/lib/supabase/server";

/**
 * Ziel des Links aus der E-Mail "Passwort zurücksetzen": löst den Code gegen
 * eine Anmeldung ein und führt zur Seite, auf der das neue Passwort vergeben wird.
 */
export async function GET(request: NextRequest) {
  const go = (path: string, kind: "ok" | "fehler", message: string) =>
    NextResponse.redirect(`${SITE.url}${path}?${kind}=${encodeURIComponent(message)}`);
  const invalid = () =>
    go("/content/passwort-vergessen", "fehler", "Der Link ist abgelaufen oder wurde schon benutzt. Bitte einen neuen anfordern.");

  const code = request.nextUrl.searchParams.get("code");
  if (!supabaseConfigured || !code) return invalid();

  const supabase = await serverClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return invalid();

  if (!(await currentEditor())) {
    await supabase.auth.signOut();
    return go("/content/login", "fehler", "Dieses Konto ist für das Backend nicht freigeschaltet.");
  }
  return go("/content/konto", "ok", "Angemeldet. Bitte jetzt ein neues Passwort vergeben.");
}
