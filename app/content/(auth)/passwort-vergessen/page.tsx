import Link from "next/link";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { requestPasswordReset } from "@/lib/content/actions";

export const dynamic = "force-dynamic";

export default async function ForgotPasswordPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  return (
    <>
      <h1>Passwort vergessen</h1>
      <p className="muted">
        Wir schicken einen Link an die E-Mail-Adresse des Kontos. Über den Link wird man angemeldet und vergibt ein
        neues Passwort.
      </p>
      <Flash params={params} />
      <form className="form" action={requestPasswordReset}>
        <label>
          E-Mail-Adresse
          <input type="email" name="email" required autoComplete="username" />
        </label>
        <div className="row">
          <button className="button" type="submit">
            Link zusenden
          </button>
          <Link href="/content/login">Zurück zur Anmeldung</Link>
        </div>
      </form>
    </>
  );
}
