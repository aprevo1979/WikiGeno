import type { Metadata } from "next";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { changeOwnPassword } from "@/lib/content/actions";
import { requireEditor } from "@/lib/content/guard";

export const metadata: Metadata = { title: "Konto" };

export default async function AccountPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const { profile } = await requireEditor();

  return (
    <>
      <h1>Konto</h1>
      <p>
        {profile.display_name} · {profile.email} · {profile.role === "admin" ? "Administrator" : "Benutzer"}
      </p>
      <Flash params={params} />
      <h2>Passwort ändern</h2>
      <form className="form" action={changeOwnPassword}>
        <label>
          Neues Passwort
          <span className="hint">Mindestens 12 Zeichen.</span>
          <input type="password" name="password" required minLength={12} autoComplete="new-password" />
        </label>
        <label>
          Neues Passwort wiederholen
          <input type="password" name="password2" required minLength={12} autoComplete="new-password" />
        </label>
        <div className="row">
          <button className="button" type="submit">
            Passwort ändern
          </button>
        </div>
      </form>
    </>
  );
}
