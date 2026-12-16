import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/lib/content/actions";
import { requireEditor } from "@/lib/content/guard";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: { default: "Backend", template: "%s – Backend" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const [{ profile }, settings] = await Promise.all([requireEditor(), getSettings()]);
  const isAdmin = profile.role === "admin";

  return (
    <>
      <header className="site-header admin-header">
        <div className="site-header-inner">
          <Link href="/content" className="brand">
            <span className="brand-name">{settings.siteName} · Backend</span>
          </Link>
          <nav className="header-links" aria-label="Konto">
            <Link href="/">Zur Website</Link>
            <Link href="/content/konto">{profile.display_name || profile.email}</Link>
            <form action={logout} className="inline-form">
              <button className="button small secondary" type="submit">
                Abmelden
              </button>
            </form>
          </nav>
        </div>
      </header>

      <div className="shell with-sidebar">
        <aside className="sidebar admin-nav">
          <nav aria-label="Inhalte">
            <h2>Inhalte</h2>
            <ul>
              <li>
                <Link href="/content">Übersicht</Link>
              </li>
              <li>
                <Link href="/content/artikel">Artikel</Link>
              </li>
              <li>
                <Link href="/content/artikel/neu">Neuer Artikel</Link>
              </li>
              <li>
                <Link href="/content/import">KI-Import (PDF, Text)</Link>
              </li>
              <li>
                <Link href="/content/auftraege">KI-Aufträge</Link>
              </li>
            </ul>
          </nav>
          {isAdmin && (
            <nav aria-label="Verwaltung">
              <h2>Verwaltung</h2>
              <ul>
                <li>
                  <Link href="/content/kategorien">Kategorien</Link>
                </li>
                <li>
                  <Link href="/content/benutzer">Benutzer</Link>
                </li>
                <li>
                  <Link href="/content/design">Design</Link>
                </li>
              </ul>
            </nav>
          )}
        </aside>
        <main className="page">{children}</main>
      </div>
    </>
  );
}
