/**
 * Strukturierte Daten (schema.org) für Suchmaschinen.
 * "<" wird ersetzt, damit Text aus Artikeln das Skript-Element nicht beenden kann.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
