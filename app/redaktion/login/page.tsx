import type { Metadata } from "next";
import { supabaseConfigured } from "@/lib/site";
import { login } from "../actions";

export const metadata: Metadata = { title: "Anmeldung Redaktion", robots: { index: false } };

type Props = { searchParams: Promise<{ fehler?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { fehler } = await searchParams;

  return (
    <>
      <h1>Anmeldung Redaktion</h1>

      {!supabaseConfigured && (
        <p className="notice">
          Die Datenbank ist noch nicht verbunden. Sobald das Supabase-Projekt eingetragen ist, kann sich die Redaktion
          hier anmelden.
        </p>
      )}
      {fehler === "anmeldung" && (
        <p className="notice error" role="alert">
          Die Anmeldung hat nicht geklappt. Bitte E-Mail-Adresse und Passwort prüfen.
        </p>
      )}
      {fehler === "rechte" && (
        <p className="notice error" role="alert">
          Dieses Konto ist nicht für die Redaktion freigeschaltet.
        </p>
      )}

      <form className="form" action={login} style={{ maxWidth: "24rem" }}>
        <label>
          E-Mail-Adresse
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Passwort
          <input type="password" name="password" autoComplete="current-password" required />
        </label>
        <div className="row">
          <button className="button" type="submit" disabled={!supabaseConfigured}>
            Anmelden
          </button>
        </div>
      </form>
    </>
  );
}
