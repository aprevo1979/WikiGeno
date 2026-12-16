import Link from "next/link";
import { getCategories } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { SITE } from "@/lib/site";

/** Rahmen der öffentlichen Seiten: Kopfzeile, Seitenleiste, Inhaltsfläche, Fußzeile. */
export async function WikiShell({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/" className="brand">
            <span className="brand-name">{settings.siteName}</span>
            <span className="brand-tagline">{settings.tagline}</span>
          </Link>
          <form className="search" action="/suche" role="search">
            <input type="search" name="q" placeholder={`${settings.siteName} durchsuchen`} aria-label="Suchbegriff" />
            <button type="submit">Suchen</button>
          </form>
          <nav className="header-links" aria-label="Konto">
            <Link href="/content">Anmelden</Link>
          </nav>
        </div>
      </header>

      <div className={settings.showSidebar ? "shell with-sidebar" : "shell"}>
        {settings.showSidebar && (
          <aside className="sidebar">
            <nav aria-label="Navigation">
              <h2>Navigation</h2>
              <ul>
                <li>
                  <Link href="/">Hauptseite</Link>
                </li>
                <li>
                  <Link href="/artikel">Alle Artikel</Link>
                </li>
                <li>
                  <Link href="/zufall" prefetch={false}>
                    Zufälliger Artikel
                  </Link>
                </li>
              </ul>
            </nav>
            <nav aria-label="Themen">
              <h2>Themen</h2>
              <ul>
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/kategorie/${c.slug}`}>{c.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
        <main className="page">{children}</main>
      </div>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <p>
            {settings.siteName} ist ein Angebot des{" "}
            <a href={SITE.operator.website} rel="noopener">
              {SITE.operator.name}
            </a>
            .
          </p>
          {settings.footerNote && <p>{settings.footerNote}</p>}
          <ul>
            <li>
              <Link href="/datenschutz">Datenschutz</Link>
            </li>
            <li>
              <Link href="/impressum">Impressum</Link>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
