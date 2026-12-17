import type { Metadata } from "next";
import { SITE } from "./site";

type Share = {
  title: string;
  description: string;
  /** Pfad der Seite, z. B. "/wiki/vorstand". Wird zur Canonical-Adresse. */
  path: string;
  siteName: string;
  /** Bei Artikeln: Zeitpunkt der letzten Änderung (ISO). */
  modified?: string;
};

/**
 * Canonical-Adresse und Vorschau-Angaben (Open Graph, X) für eine öffentliche Seite.
 * Next.js führt verschachtelte Angaben wie "openGraph" nicht zusammen, sondern
 * ersetzt sie: deshalb liefert diese Funktion immer den vollständigen Satz.
 */
// Das Vorschaubild aus app/opengraph-image.tsx. Es muss hier genannt werden,
// weil eigene "openGraph"-Angaben einer Seite das automatisch gesetzte Bild verdrängen.
const IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE.name} – ${SITE.tagline}` };

export function shareMeta({ title, description, path, siteName, modified }: Share): Metadata {
  return {
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName,
      locale: "de_DE",
      images: [IMAGE],
      ...(modified ? { type: "article" as const, modifiedTime: modified } : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title, description, images: [IMAGE] },
  };
}

/** Der Betreiber als schema.org-Organisation (Herausgeber der Artikel). */
export const PUBLISHER = {
  "@type": "Organization",
  name: SITE.operator.name,
  alternateName: SITE.operator.short,
  url: SITE.operator.website,
};

/** Absolute Adresse zu einem Pfad der Seite. */
export function absolute(path: string): string {
  return `${SITE.url}${path}`;
}
