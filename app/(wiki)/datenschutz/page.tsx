import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  alternates: { canonical: "/datenschutz" },
};

export default function DatenschutzPage() {
  const o = SITE.operator;
  return (
    <div className="prose">
      <h1>Datenschutzerklärung</h1>
      <p>
        Der {o.name} nimmt den Schutz Ihrer personenbezogenen Daten ernst. Im Folgenden informieren wir Sie darüber,
        welche Daten beim Besuch von wikigeno.de verarbeitet werden.
      </p>

      <h2>1. Verantwortlicher</h2>
      <p>
        {o.name}
        <br />
        {o.street}
        <br />
        {o.city}
        <br />
        E-Mail: <a href={`mailto:${o.email}`}>{o.email}</a>
      </p>

      <h2>2. Besuch der Website</h2>
      <p>
        Beim Abruf dieser Website übermittelt Ihr Browser automatisch Informationen an den Server unseres
        Hosting-Anbieters. Diese werden vorübergehend in Server-Logdateien gespeichert:
      </p>
      <ul>
        <li>IP-Adresse</li>
        <li>Datum und Uhrzeit des Zugriffs</li>
        <li>Name und Adresse (URL) der abgerufenen Seite</li>
        <li>Website, von der aus der Zugriff erfolgt (Referrer-URL)</li>
        <li>verwendeter Browser und verwendetes Betriebssystem</li>
      </ul>
      <p>
        Die Verarbeitung dient dem sicheren und störungsfreien Betrieb der Website sowie der Abwehr und Aufklärung von
        Angriffen. Rechtsgrundlage ist Art. 6 Abs. 1 S. 1 lit. f DSGVO; unser berechtigtes Interesse ergibt sich aus
        den genannten Zwecken. Wir nutzen diese Daten nicht, um Rückschlüsse auf Ihre Person zu ziehen.
      </p>

      <h2>3. Hosting</h2>
      <p>
        Diese Website wird bei Hostinger auf Servern in Frankfurt am Main betrieben. Der Anbieter verarbeitet die unter
        Ziffer 2 genannten Daten in unserem Auftrag (Art. 28 DSGVO).
      </p>

      <h2>4. Datenbank</h2>
      <p>
        Die Artikel dieses Wikis sind in einer Datenbank des Dienstes Supabase gespeichert. Die Artikel werden von
        unserem Server abgerufen; Ihr Browser baut beim Lesen keine Verbindung zu Supabase auf.
      </p>

      <h2>5. Cookies, Analyse und Einbindungen Dritter</h2>
      <p>
        Beim Lesen des Wikis werden keine Cookies gesetzt. Wir setzen keine Analyse- oder Werbedienste ein und binden
        keine Inhalte von Drittanbietern ein (zum Beispiel Schriftarten, Karten oder Videos).
      </p>
      <p>
        Nur im geschützten Redaktionsbereich wird nach der Anmeldung ein technisch notwendiges Cookie gesetzt, das die
        Anmeldung aufrechterhält (§ 25 Abs. 2 Nr. 2 TDDDG, Art. 6 Abs. 1 S. 1 lit. b und f DSGVO). Von
        Redaktionsmitgliedern werden die E-Mail-Adresse und ein Passwort in verschlüsselter Form bei Supabase
        gespeichert; bei Änderungen an Artikeln wird gespeichert, welches Redaktionsmitglied die Änderung vorgenommen
        hat.
      </p>
      <p>
        Redaktionsmitglieder können im Redaktionsbereich Dokumente und Artikeltexte von dem KI-Dienst Claude des
        Anbieters Anthropic bearbeiten lassen. Dabei werden ausschließlich diese redaktionellen Inhalte übermittelt;
        Daten der Leserinnen und Leser des Wikis werden nicht an Anthropic übertragen.
      </p>

      <h2>6. Kontaktaufnahme per E-Mail</h2>
      <p>
        Wenn Sie uns per E-Mail schreiben, verarbeiten wir Ihre Angaben, um Ihre Anfrage zu beantworten (Art. 6 Abs. 1
        S. 1 lit. b oder f DSGVO). Die Daten werden gelöscht, sobald sie für diesen Zweck nicht mehr erforderlich sind
        und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.
      </p>

      <h2>7. Weitergabe von Daten</h2>
      <p>
        Wir geben personenbezogene Daten nur an Dienstleister weiter, die uns beim Betrieb dieser Website unterstützen
        und die Daten ausschließlich in unserem Auftrag verarbeiten, oder wenn wir gesetzlich dazu verpflichtet sind.
      </p>

      <h2>8. Ihre Rechte</h2>
      <p>Sie haben nach der Datenschutz-Grundverordnung das Recht auf</p>
      <ul>
        <li>Auskunft über Ihre bei uns verarbeiteten Daten (Art. 15 DSGVO),</li>
        <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
        <li>Löschung (Art. 17 DSGVO),</li>
        <li>Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
        <li>Datenübertragbarkeit (Art. 20 DSGVO),</li>
        <li>
          Widerspruch gegen eine Verarbeitung, die auf Art. 6 Abs. 1 S. 1 lit. f DSGVO beruht (Art. 21 DSGVO).
        </li>
      </ul>
      <p>
        Zur Ausübung Ihrer Rechte genügt eine Nachricht an <a href={`mailto:${o.email}`}>{o.email}</a>.
      </p>

      <h2>9. Beschwerderecht</h2>
      <p>
        Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO). Für uns
        zuständig ist der Landesbeauftragte für den Datenschutz Niedersachsen, Prinzenstraße 5, 30159 Hannover.
      </p>

      <h2>10. Stand</h2>
      <p>Diese Datenschutzerklärung hat den Stand Dezember 2026.</p>
    </div>
  );
}
