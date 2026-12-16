import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} – ${SITE.tagline}`, template: `%s – ${SITE.name}` },
  description: SITE.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>
        <header className="site-header">
          <div className="container">
            <Link href="/" className="brand">
              Wiki<span>Geno</span>
            </Link>
            <nav className="site-nav" aria-label="Hauptnavigation">
              <Link href="/artikel">Alle Artikel</Link>
            </nav>
            <form className="search" action="/suche" role="search">
              <input type="search" name="q" placeholder="WikiGeno durchsuchen" aria-label="Suchbegriff" />
              <button type="submit">Suchen</button>
            </form>
          </div>
        </header>

        <main>
          <div className="container">{children}</div>
        </main>

        <footer className="site-footer">
          <div className="container">
            <nav aria-label="Rechtliches">
              <Link href="/impressum">Impressum</Link>
              <Link href="/datenschutz">Datenschutz</Link>
              <Link href="/redaktion">Redaktion</Link>
            </nav>
            <p>
              {SITE.name} ist ein Angebot des{" "}
              <a href={SITE.operator.website} rel="noopener">
                {SITE.operator.name}
              </a>
              .
            </p>
            <p>
              Die Artikel dienen der allgemeinen Information und ersetzen keine Rechts- oder Steuerberatung im
              Einzelfall.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
