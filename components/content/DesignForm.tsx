"use client";

import { useState, type CSSProperties } from "react";
import { resetDesign, saveDesign } from "@/lib/content/actions";
import { COLOR_FIELDS, DEFAULT_SETTINGS, FONTS, settingsToVars, type DesignSettings } from "@/lib/design";

type Props = { settings: DesignSettings; fonts: { id: string; name: string }[] };

/** Einstellungen des Designsystems mit Vorschau, die jede Änderung sofort zeigt. */
export function DesignForm({ settings, fonts }: Props) {
  const [s, setS] = useState(settings);
  const set = <K extends keyof DesignSettings>(key: K, value: DesignSettings[K]) => setS({ ...s, [key]: value });

  const fontOptions = (
    <>
      {Object.entries(FONTS).map(([key, font]) => (
        <option key={key} value={key}>
          {font.label}
        </option>
      ))}
      {fonts.map((font) => (
        <option key={font.id} value={`upload:${font.id}`}>
          Eigene Schrift: {font.name}
        </option>
      ))}
    </>
  );

  // Die Vorschau bekommt dieselben Variablen wie die Website, nur auf diesen Kasten begrenzt.
  // Eine neu gewählte eigene Schrift zeigt die Vorschau erst nach dem Speichern.
  const preview = {
    ...settingsToVars(s),
    background: "var(--chrome)",
    color: "var(--text)",
    fontFamily: "var(--font-body)",
    fontSize: "var(--font-size)",
    lineHeight: "var(--line-height)",
    border: "1px solid var(--border)",
    padding: "1rem",
  } as CSSProperties;

  return (
    <>
      <form className="form" action={saveDesign} style={{ maxWidth: "none" }}>
        <fieldset>
          <legend>Name und Texte</legend>
          <div className="field-grid">
            <label>
              Name der Website
              <input type="text" name="siteName" required value={s.siteName} onChange={(e) => set("siteName", e.target.value)} />
            </label>
            <label>
              Untertitel
              <input type="text" name="tagline" value={s.tagline} onChange={(e) => set("tagline", e.target.value)} />
            </label>
          </div>
          <label>
            Hinweis in der Fußzeile
            <input type="text" name="footerNote" value={s.footerNote} onChange={(e) => set("footerNote", e.target.value)} />
          </label>
        </fieldset>

        <fieldset>
          <legend>Farben</legend>
          <div className="field-grid">
            {COLOR_FIELDS.map(({ key, label }) => (
              <label key={key}>
                {label}
                <span className="row">
                  <input
                    type="color"
                    name={`color_${key}`}
                    value={s.colors[key]}
                    onChange={(e) => set("colors", { ...s.colors, [key]: e.target.value })}
                  />
                  <code>{s.colors[key]}</code>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Schrift</legend>
          <div className="field-grid">
            <label>
              Schrift für Fließtext
              <select name="fontBody" value={s.fontBody} onChange={(e) => set("fontBody", e.target.value)}>
                {fontOptions}
              </select>
            </label>
            <label>
              Schrift für Überschriften
              <select name="fontHeading" value={s.fontHeading} onChange={(e) => set("fontHeading", e.target.value)}>
                {fontOptions}
              </select>
            </label>
            <label>
              Schriftgröße (Pixel)
              <input type="number" name="fontSize" min={13} max={22} step={1} value={s.fontSize} onChange={(e) => set("fontSize", Number(e.target.value))} />
            </label>
            <label>
              Zeilenabstand
              <input type="number" name="lineHeight" min={1.2} max={2.2} step={0.05} value={s.lineHeight} onChange={(e) => set("lineHeight", Number(e.target.value))} />
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Aufbau</legend>
          <div className="field-grid">
            <label>
              Breite des Inhalts (rem)
              <span className="hint">60 entspricht etwa 960 Pixeln.</span>
              <input type="number" name="contentWidth" min={40} max={110} step={1} value={s.contentWidth} onChange={(e) => set("contentWidth", Number(e.target.value))} />
            </label>
            <label>
              Eckenrundung (Pixel)
              <span className="hint">0 ergibt eckige Kästen und Schaltflächen.</span>
              <input type="number" name="radius" min={0} max={16} step={1} value={s.radius} onChange={(e) => set("radius", Number(e.target.value))} />
            </label>
          </div>
          <label className="check">
            <input type="checkbox" name="showSidebar" checked={s.showSidebar} onChange={(e) => set("showSidebar", e.target.checked)} />
            Seitenleiste mit Navigation und Themen anzeigen
          </label>
        </fieldset>

        <div className="row">
          <button className="button" type="submit">
            Design speichern
          </button>
          <button className="button secondary" type="button" onClick={() => setS(settings)}>
            Änderungen verwerfen
          </button>
          <button className="button secondary" type="button" onClick={() => setS(DEFAULT_SETTINGS)}>
            Wikipedia-Standard laden
          </button>
        </div>
      </form>

      <h2>Vorschau und Bausteine</h2>
      <p className="muted small">So sehen die Bausteine der Website mit den Werten oben aus. Gespeichert wird erst mit „Design speichern“.</p>
      <div style={preview}>
        <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.6rem" }}>{s.siteName}</div>
        <div className="muted small">{s.tagline}</div>
        <div className="page" style={{ marginTop: "0.75rem" }}>
          <h1>Überschrift eines Artikels</h1>
          <p className="site-sub">Aus {s.siteName}</p>
          <div className="prose">
            <p>
              Die <strong>eingetragene Genossenschaft</strong> ist eine Gesellschaft mit nicht geschlossener
              Mitgliederzahl. Ein <a href="#vorschau">Verweis auf einen Artikel</a> und ein{" "}
              <a href="#vorschau" style={{ color: "var(--visited)" }}>
                besuchter Verweis
              </a>
              .
            </p>
            <h2>Abschnitt</h2>
            <h3>Unterabschnitt</h3>
            <ul>
              <li>Erster Punkt einer Aufzählung</li>
              <li>Zweiter Punkt</li>
            </ul>
            <blockquote>
              <p>Ein Zitat, zum Beispiel der Wortlaut eines Paragrafen.</p>
            </blockquote>
            <table>
              <thead>
                <tr>
                  <th>Organ</th>
                  <th>Aufgabe</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Vorstand</td>
                  <td>Leitung und Vertretung</td>
                </tr>
                <tr>
                  <td>Aufsichtsrat</td>
                  <td>Überwachung des Vorstands</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="catlinks">
            Kategorie: <a href="#vorschau">Grundlagen</a>
          </div>
          <p className="notice">Ein Hinweis.</p>
          <p className="notice success">Eine Erfolgsmeldung.</p>
          <p className="notice error">Eine Fehlermeldung.</p>
          <div className="row" style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
            <button className="button" type="button">
              Schaltfläche
            </button>
            <button className="button secondary" type="button">
              Zweite Schaltfläche
            </button>
            <span className="badge ok">veröffentlicht</span>
            <span className="badge">Entwurf</span>
          </div>
        </div>
      </div>

      <h2>Zurücksetzen</h2>
      <form action={resetDesign}>
        <p className="muted">Stellt sofort den Wikipedia-Standard wieder her und überschreibt alle Werte oben.</p>
        <button className="button danger" type="submit">
          Auf Standard zurücksetzen
        </button>
      </form>
    </>
  );
}
