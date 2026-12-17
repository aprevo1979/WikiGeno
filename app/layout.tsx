import type { Metadata } from "next";
import { getSettings, settingsToCss } from "@/lib/settings";
import { SITE } from "@/lib/site";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    metadataBase: new URL(SITE.url),
    title: { default: `${settings.siteName} – ${settings.tagline}`, template: `%s – ${settings.siteName}` },
    description: SITE.description,
    // Grundangaben für Seiten ohne eigene Vorschau-Angaben (siehe lib/seo.ts).
    openGraph: { siteName: settings.siteName, locale: "de_DE", type: "website" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="de">
      <head>
        {/* Werte aus dem Designsystem; settingsToCss lässt nur geprüfte Werte durch. */}
        <style dangerouslySetInnerHTML={{ __html: settingsToCss(settings) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
