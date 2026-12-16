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

function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M4 4l16 16" />}
    </svg>
  );
}

type InputProps = {
  name: string;
  value?: string;
  onChange?: (value: string) => void;
  visible?: boolean;
  onToggle?: () => void;
  autoComplete: "current-password" | "new-password" | "off";
  minLength?: number;
  placeholder?: string;
  ariaLabel?: string;
};

/**
 * Passwortfeld, das die Eingabe verdeckt. Das Auge rechts zeigt sie bei Bedarf an.
 * Ohne visible/onToggle verwaltet das Feld die Sichtbarkeit selbst.
 */
export function PasswordInput(props: InputProps) {
  const [ownVisible, setOwnVisible] = useState(false);
  const visible = props.visible ?? ownVisible;
  const toggle = props.onToggle ?? (() => setOwnVisible(!ownVisible));

  return (
    <span className="pw-wrap">
      <input
        type={visible ? "text" : "password"}
        name={props.name}
        required
        minLength={props.minLength}
        autoComplete={props.autoComplete}
        spellCheck={false}
        placeholder={props.placeholder}
        aria-label={props.ariaLabel}
        {...(props.onChange ? { value: props.value ?? "", onChange: (e) => props.onChange!(e.target.value) } : {})}
      />
      <button
        type="button"
        className="pw-eye"
        onClick={toggle}
        aria-pressed={visible}
        aria-label={visible ? "Passwort verbergen" : "Passwort anzeigen"}
        title={visible ? "Passwort verbergen" : "Passwort anzeigen"}
      >
        <EyeIcon crossed={visible} />
      </button>
    </span>
  );
}

type Props = {
  label: string;
  hint?: string;
  /** Feldname der Wiederholung; ohne ihn gibt es kein zweites Feld. */
  repeatName?: string;
};

/**
 * Feld für ein neues Passwort mit Schaltfläche, die ein sicheres Passwort
 * erzeugt. Das Passwort entsteht im Browser, bleibt verdeckt und wird erst
 * mit dem Formular gesendet.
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
    setMessage("Passwort erzeugt und eingetragen. Bitte kopieren und im Passwortmanager speichern; das Auge zeigt es an.");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      setMessage("In die Zwischenablage kopiert.");
    } catch {
      setMessage("Kopieren nicht möglich. Bitte das Passwort mit dem Auge anzeigen und von Hand kopieren.");
    }
  }

  return (
    <>
      <label>
        {label}
        <span className="hint">{hint ?? "Mindestens 12 Zeichen."}</span>
        <PasswordInput
          name="password"
          value={password}
          onChange={setPassword}
          visible={visible}
          onToggle={() => setVisible(!visible)}
          autoComplete="new-password"
          minLength={12}
        />
      </label>
      <div className="row">
        <button className="button small secondary" type="button" onClick={generate}>
          Sicheres Passwort erzeugen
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
          <PasswordInput
            name={repeatName}
            value={repeat}
            onChange={setRepeat}
            visible={visible}
            onToggle={() => setVisible(!visible)}
            autoComplete="new-password"
            minLength={12}
          />
        </label>
      )}
    </>
  );
}
