import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Seite nicht gefunden</h1>
      <p>Diesen Artikel gibt es im WikiGeno noch nicht, oder die Adresse stimmt nicht.</p>
      <p>
        <Link href="/artikel">Alle Artikel ansehen</Link> oder die Suche oben nutzen.
      </p>
    </>
  );
}
