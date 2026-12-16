import { PasswordInput } from "@/components/content/PasswordField";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { login } from "@/lib/content/actions";
import { supabaseConfigured } from "@/lib/site";
import { adminConfigured, adminExists } from "@/lib/supabase/admin";
import { currentEditor } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  if (supabaseConfigured && (await currentEditor())) redirect("/content");

  // Solange es keinen Administrator gibt, führt der Weg über die Ersteinrichtung.
  const needsSetup = adminConfigured && !(await adminExists().catch(() => true));

  return (
    <>
      <h1>Anmelden</h1>
      <p className="muted">Backend für die Redaktion.</p>
      <Flash params={params} />
      {!supabaseConfigured && <p className="notice error">Die Datenbank ist noch nicht verbunden.</p>}
      {needsSetup && (
        <p className="notice">
          Es gibt noch kein Administratorkonto. <Link href="/content/einrichten">Jetzt einrichten</Link>
        </p>
      )}
      <form className="form" action={login}>
        <label>
          E-Mail-Adresse
          <input type="email" name="email" required autoComplete="username" />
        </label>
        <label>
          Passwort
          <PasswordInput name="password" autoComplete="current-password" />
        </label>
        <div className="row">
          <button className="button" type="submit">
            Anmelden
          </button>
          <Link href="/content/passwort-vergessen">Passwort vergessen?</Link>
        </div>
      </form>
    </>
  );
}
