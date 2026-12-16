import { redirect } from "next/navigation";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { setupAdmin } from "@/lib/content/actions";
import { adminConfigured, adminExists } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function SetupPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const ready = adminConfigured && Boolean(process.env.CONTENT_SETUP_CODE);
  if (ready && (await adminExists())) redirect("/content/login");

  return (
    <>
      <h1>Ersteinrichtung</h1>
      <p className="muted">Legt einmalig das Administratorkonto an. Danach ist diese Seite gesperrt.</p>
      <Flash params={params} />
      {!ready ? (
        <p className="notice error">
          Auf dem Server fehlen noch die Umgebungsvariablen <code>SUPABASE_SECRET_KEY</code> und{" "}
          <code>CONTENT_SETUP_CODE</code>.
        </p>
      ) : (
        <form className="form" action={setupAdmin}>
          <label>
            Einrichtungscode
            <span className="hint">Der Wert der Umgebungsvariable CONTENT_SETUP_CODE.</span>
            <input type="password" name="code" required autoComplete="off" />
          </label>
          <label>
            Name
            <input type="text" name="name" required autoComplete="name" />
          </label>
          <label>
            E-Mail-Adresse
            <input type="email" name="email" required autoComplete="username" />
          </label>
          <label>
            Passwort
            <span className="hint">Mindestens 12 Zeichen.</span>
            <input type="password" name="password" required minLength={12} autoComplete="new-password" />
          </label>
          <label>
            Passwort wiederholen
            <input type="password" name="password2" required minLength={12} autoComplete="new-password" />
          </label>
          <div className="row">
            <button className="button" type="submit">
              Administratorkonto anlegen
            </button>
          </div>
        </form>
      )}
    </>
  );
}
