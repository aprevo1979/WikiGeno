import { PasswordField } from "@/components/content/PasswordField";
import type { Metadata } from "next";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { createUser, deleteUser, resetUserPassword, updateUser } from "@/lib/content/actions";
import { requireAdmin } from "@/lib/content/guard";
import { adminConfigured } from "@/lib/supabase/admin";
import type { Profile } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Benutzer" };

const date = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeZone: "Europe/Berlin" });

export default async function UsersPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  const { supabase, user } = await requireAdmin();
  const { data } = await supabase
    .from("profiles")
    .select("user_id, email, display_name, role, active, created_at")
    .order("created_at");
  const profiles = (data ?? []) as Profile[];

  return (
    <>
      <h1>Benutzer</h1>
      <p className="muted">
        Der Administrator verwaltet Benutzer, Kategorien und das Design. Benutzer schreiben, importieren und
        veröffentlichen Artikel.
      </p>
      <Flash params={params} />
      {!adminConfigured && (
        <p className="notice error">
          Die Benutzerverwaltung braucht auf dem Server die Umgebungsvariable <code>SUPABASE_SECRET_KEY</code>.
        </p>
      )}

      {profiles.map((p) => {
        const self = p.user_id === user.id;
        return (
          <div key={p.user_id} style={{ marginBottom: "1rem" }}>
            <div className="form">
              <fieldset>
                <legend>
                  {p.display_name || p.email} {self && <span className="badge">das bin ich</span>}{" "}
                  {!p.active && <span className="badge warn">gesperrt</span>}
                </legend>
                <p className="small muted" style={{ margin: 0 }}>
                  {p.email} · angelegt am {date.format(new Date(p.created_at))}
                </p>
                {self ? (
                  <p className="small" style={{ margin: 0 }}>
                    Rolle: Administrator. Das eigene Passwort lässt sich unter „Konto“ ändern.
                  </p>
                ) : (
                  <>
                    <form action={updateUser} className="row">
                      <input type="hidden" name="user_id" value={p.user_id} />
                      <select name="role" defaultValue={p.role} aria-label="Rolle" style={{ width: "auto" }}>
                        <option value="editor">Benutzer</option>
                        <option value="admin">Administrator</option>
                      </select>
                      <label className="check">
                        <input type="checkbox" name="active" defaultChecked={p.active} /> darf sich anmelden
                      </label>
                      <button className="button small" type="submit">
                        Speichern
                      </button>
                    </form>
                    <details>
                      <summary>Passwort zurücksetzen</summary>
                      <form action={resetUserPassword} className="form" style={{ marginTop: "0.75rem" }}>
                        <input type="hidden" name="user_id" value={p.user_id} />
                        <PasswordField
                          label="Neues Passwort"
                          hint="Mindestens 12 Zeichen. Bitte auf sicherem Weg weitergeben. Der Benutzer kann sein Passwort auch selbst über „Passwort vergessen?“ auf der Anmeldeseite zurücksetzen."
                        />
                        <div className="row">
                          <button className="button small secondary" type="submit">
                            Passwort setzen
                          </button>
                        </div>
                      </form>
                    </details>
                    <form action={deleteUser} className="row">
                      <input type="hidden" name="user_id" value={p.user_id} />
                      <label className="check">
                        <input type="checkbox" required /> endgültig löschen
                      </label>
                      <button className="button small danger" type="submit">
                        Benutzer löschen
                      </button>
                    </form>
                  </>
                )}
              </fieldset>
            </div>
          </div>
        );
      })}

      <h2>Neuer Benutzer</h2>
      <form className="form" action={createUser}>
        <div className="field-grid">
          <label>
            Name
            <input type="text" name="name" required autoComplete="off" />
          </label>
          <label>
            E-Mail-Adresse
            <input type="email" name="email" required autoComplete="off" />
          </label>
          <label>
            Rolle
            <select name="role" defaultValue="editor">
              <option value="editor">Benutzer</option>
              <option value="admin">Administrator</option>
            </select>
          </label>
        </div>
        <PasswordField
          label="Startpasswort"
          hint="Mindestens 12 Zeichen. Bitte auf sicherem Weg weitergeben; der Benutzer ändert es nach der ersten Anmeldung unter „Konto“."
        />
        <div className="row">
          <button className="button" type="submit" disabled={!adminConfigured}>
            Benutzer anlegen
          </button>
        </div>
      </form>
    </>
  );
}
