import Link from "next/link";
import { WikiShell } from "@/components/WikiShell";

export default function NotFound() {
  return (
    <WikiShell>
      <h1>Seite nicht gefunden</h1>
      <p>Diesen Artikel gibt es noch nicht, oder die Adresse stimmt nicht.</p>
      <p>
        <Link href="/artikel">Alle Artikel ansehen</Link> oder die Suche oben nutzen.
      </p>
    </WikiShell>
  );
}
