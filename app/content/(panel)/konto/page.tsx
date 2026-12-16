import { PasswordField } from "@/components/content/PasswordField";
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
        <PasswordField label="Neues Passwort" repeatName="password2" />
        <div className="row">
          <button className="button" type="submit">
            Passwort ändern
          </button>
        </div>
      </form>
    </>
  );
}
