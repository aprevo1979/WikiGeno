// Designsystem: alle Gestaltungswerte der Website an einer Stelle.
// Der Administrator ändert sie unter /content/design; gespeichert werden sie
// in der Tabelle site_settings und als CSS-Variablen ausgegeben.

export const FONTS = {
  "sans-standard": {
    label: "Serifenlos (Standard, wie Wikipedia)",
    stack: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Lato, Helvetica, Arial, sans-serif',
  },
  arial: { label: "Arial / Helvetica", stack: 'Arial, Helvetica, "Liberation Sans", sans-serif' },
  verdana: { label: "Verdana", stack: 'Verdana, Geneva, "DejaVu Sans", sans-serif' },
  tahoma: { label: "Tahoma", stack: "Tahoma, Geneva, sans-serif" },
  trebuchet: { label: "Trebuchet", stack: '"Trebuchet MS", "Lucida Grande", sans-serif' },
  "serif-standard": {
    label: "Serifenschrift (Standard, wie Wikipedia)",
    stack: '"Linux Libertine", Georgia, Times, "Source Serif 4", serif',
  },
  georgia: { label: "Georgia", stack: 'Georgia, "Times New Roman", serif' },
  times: { label: "Times New Roman", stack: '"Times New Roman", Times, "Liberation Serif", serif' },
  palatino: { label: "Palatino", stack: '"Palatino Linotype", Palatino, "Book Antiqua", serif' },
  mono: { label: "Festbreite", stack: 'ui-monospace, "Cascadia Mono", Consolas, "Courier New", monospace' },
} as const;

export type FontKey = keyof typeof FONTS;

/** Eine vom Administrator hochgeladene Schrift wird als "upload:<id>" gespeichert. */
const UPLOAD = /^upload:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;

export function uploadedFontId(value: string): string | null {
  return UPLOAD.exec(value)?.[1] ?? null;
}

export const COLOR_FIELDS = [
  { key: "page", label: "Seitenhintergrund (Artikel)" },
  { key: "chrome", label: "Rahmenflächen (Kopf, Seitenleiste, Kästen)" },
  { key: "text", label: "Text" },
  { key: "muted", label: "Nebentext" },
  { key: "link", label: "Verweise" },
  { key: "visited", label: "Besuchte Verweise" },
  { key: "border", label: "Linien und Rahmen" },
  { key: "accent", label: "Akzent (Schaltflächen, Hervorhebungen)" },
] as const;

export type ColorKey = (typeof COLOR_FIELDS)[number]["key"];

export type DesignSettings = {
  siteName: string;
  tagline: string;
  footerNote: string;
  colors: Record<ColorKey, string>;
  fontBody: string;
  fontHeading: string;
  fontSize: number;
  lineHeight: number;
  contentWidth: number;
  radius: number;
  showSidebar: boolean;
};

// Voreinstellung: Aussehen wie Wikipedia.
export const DEFAULT_SETTINGS: DesignSettings = {
  siteName: "WikiGeno",
  tagline: "Das freie Nachschlagewerk zur Genossenschaft",
  footerNote:
    "Die Artikel dienen der allgemeinen Information und ersetzen keine Rechts- oder Steuerberatung im Einzelfall.",
  colors: {
    page: "#ffffff",
    chrome: "#f8f9fa",
    text: "#202122",
    muted: "#54595d",
    link: "#3366cc",
    visited: "#6a60b0",
    border: "#c8ccd1",
    accent: "#3366cc",
  },
  fontBody: "sans-standard",
  fontHeading: "serif-standard",
  fontSize: 16,
  lineHeight: 1.6,
  contentWidth: 60,
  radius: 2,
  showSidebar: true,
};

const HEX = /^#[0-9a-f]{6}$/i;

function text(value: unknown, fallback: string, max: number): string {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : fallback;
}

function number(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

function fontKey(value: unknown, fallback: string): string {
  return typeof value === "string" && (value in FONTS || UPLOAD.test(value)) ? value : fallback;
}

/** Macht aus beliebigen gespeicherten Daten gültige Einstellungen. */
export function normalizeSettings(input: unknown): DesignSettings {
  const d = DEFAULT_SETTINGS;
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const rawColors = (raw.colors && typeof raw.colors === "object" ? raw.colors : {}) as Record<string, unknown>;

  const colors = { ...d.colors };
  for (const { key } of COLOR_FIELDS) {
    const value = rawColors[key];
    if (typeof value === "string" && HEX.test(value)) colors[key] = value.toLowerCase();
  }

  return {
    siteName: text(raw.siteName, d.siteName, 60),
    tagline: text(raw.tagline, d.tagline, 160),
    footerNote: typeof raw.footerNote === "string" ? raw.footerNote.trim().slice(0, 500) : d.footerNote,
    colors,
    fontBody: fontKey(raw.fontBody, d.fontBody),
    fontHeading: fontKey(raw.fontHeading, d.fontHeading),
    fontSize: number(raw.fontSize, d.fontSize, 13, 22),
    lineHeight: number(raw.lineHeight, d.lineHeight, 1.2, 2.2),
    contentWidth: number(raw.contentWidth, d.contentWidth, 40, 110),
    radius: number(raw.radius, d.radius, 0, 16),
    showSidebar: typeof raw.showSidebar === "boolean" ? raw.showSidebar : d.showSidebar,
  };
}

function fontStack(key: string, fallbackKey: FontKey): string {
  const id = uploadedFontId(key);
  if (id) return `"wg-${id}", ${FONTS[fallbackKey].stack}`;
  return key in FONTS ? FONTS[key as FontKey].stack : FONTS[fallbackKey].stack;
}

/** CSS für das <style>-Element im Seitenkopf: Schriftdateien und Variablen. */
export function settingsToCss(s: DesignSettings): string {
  const faces = [...new Set([s.fontBody, s.fontHeading].map(uploadedFontId))]
    .filter((id): id is string => Boolean(id))
    .map((id) => `@font-face{font-family:"wg-${id}";src:url(/schrift/${id}) format("woff2");font-display:swap}`)
    .join("");
  const vars: Record<string, string> = {
    "--page": s.colors.page,
    "--chrome": s.colors.chrome,
    "--text": s.colors.text,
    "--muted": s.colors.muted,
    "--link": s.colors.link,
    "--visited": s.colors.visited,
    "--border": s.colors.border,
    "--accent": s.colors.accent,
    "--font-body": fontStack(s.fontBody, "sans-standard"),
    "--font-heading": fontStack(s.fontHeading, "serif-standard"),
    "--font-size": `${s.fontSize}px`,
    "--line-height": String(s.lineHeight),
    "--content-width": `${s.contentWidth}rem`,
    "--radius": `${s.radius}px`,
  };
  return `${faces}:root{${Object.entries(vars)
    .map(([name, value]) => `${name}:${value}`)
    .join(";")}}`;
}

/** Dieselben Werte als Stil-Objekt, für die Vorschau im Backend. */
export function settingsToVars(s: DesignSettings): Record<string, string> {
  const css = settingsToCss(s);
  const body = css.slice(css.indexOf(":root{") + 6, -1);
  return Object.fromEntries(
    body.split(";").map((pair) => {
      const at = pair.indexOf(":");
      return [pair.slice(0, at), pair.slice(at + 1)];
    }),
  );
}
