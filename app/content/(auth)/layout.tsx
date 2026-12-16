import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Backend", robots: { index: false, follow: false } };

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <header className="site-header admin-header">
        <div className="site-header-inner">
          <Link href="/" className="brand">
            <span className="brand-name">{settings.siteName}</span>
          </Link>
          <nav className="header-links">
            <Link href="/">Zur Website</Link>
          </nav>
        </div>
      </header>
      <div className="shell">
        <main className="page" style={{ maxWidth: "34rem", width: "100%", margin: "2rem auto" }}>
          {children}
        </main>
      </div>
    </>
  );
}
