export const SITE = {
  name: "WikiGeno",
  tagline: "Das freie Nachschlagewerk zur Rechtsform Genossenschaft",
  description:
    "WikiGeno erklärt die eingetragene Genossenschaft: Gründung, Satzung, Organe, Mitgliedschaft und Prüfung.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://wikigeno.de",
  operator: {
    name: "Deutscher Interessenverband der Kleingenossenschaften e.V.",
    short: "DIVK e.V.",
    street: "Gutenbergstraße 11",
    city: "31180 Giesen",
    email: "info@divk.de",
    chair: "Björn Erhard",
    register: "Vereinsregister Hildesheim: 201491",
    taxNumber: "30/270/06373",
    website: "https://www.divk.de",
  },
};

export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
