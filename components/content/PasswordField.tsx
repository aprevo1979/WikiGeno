"use client";

import { useState } from "react";

// Ohne leicht verwechselbare Zeichen (0/O, 1/l/I), damit sich das Passwort
// notfalls auch abtippen lässt.
const GROUPS = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!#$%&*+-=?@"];
const LENGTH = 20;

/** Gleichverteilte Zufallszahl von 0 bis max-1 aus dem Zufallsgenerator des Browsers. */
function randomBelow(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

function generatePassword(): string {
  const all = GROUPS.join("");
  // Aus jeder Zeichengruppe mindestens ein Zeichen, der Rest beliebig.
  const chars = GROUPS.map((group) => group[randomBelow(group.length)]);
  while (chars.length < LENGTH) chars.push(all[randomBelow(all.length)]);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomBelow(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

type Props = {
  label: string;
  hint?: string;
  /** Feldname der Wiederholung; ohne ihn gibt es kein zweites Feld. */
  repeatName?: string;
};

/**
 * Feld für ein neues Passwort mit Schaltfläche, die ein sicheres Passwort
 * erzeugt. Das Passwort entsteht im Browser und wird erst mit dem Formular gesendet.
 */
export function PasswordField({ label, hint, repeatName }: Props) {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");

  function generate() {
    const value = generatePassword();
    setPassword(value);
    setRepeat(value);
    setVisible(true);
    setMessage("Passwort erzeugt. Bitte jetzt im Passwortmanager speichern oder kopieren.");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      setMessage("In die Zwischenablage kopiert.");
    } catch {
      setMessage("Kopieren nicht möglich. Bitte das Passwort markieren und von Hand kopieren.");
    }
  }

  return (
    <>
      <label>
        {label}
        <span className="hint">{hint ?? "Mindestens 12 Zeichen."}</span>
        <input
          type={visible ? "text" : "password"}
          name="password"
          required
          minLength={12}
          autoComplete="new-password"
          spellCheck={false}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={visible ? { fontFamily: "var(--mono)" } : undefined}
        />
      </label>
      <div className="row">
        <button className="button small secondary" type="button" onClick={generate}>
          Sicheres Passwort erzeugen
        </button>
        <button className="button small secondary" type="button" onClick={() => setVisible(!visible)}>
          {visible ? "Verbergen" : "Anzeigen"}
        </button>
        <button className="button small secondary" type="button" onClick={copy} disabled={!password}>
          Kopieren
        </button>
      </div>
      {message && (
        <p className="small muted" role="status" style={{ margin: 0 }}>
          {message}
        </p>
      )}
      {repeatName && (
        <label>
          {label} wiederholen
          <input
            type={visible ? "text" : "password"}
            name={repeatName}
            required
            minLength={12}
            autoComplete="new-password"
            spellCheck={false}
            value={repeat}
            onChange={(e) => setRepeat(e.target.value)}
            style={visible ? { fontFamily: "var(--mono)" } : undefined}
          />
        </label>
      )}
    </>
  );
}
