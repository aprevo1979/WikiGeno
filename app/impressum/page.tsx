import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Impressum",
  alternates: { canonical: "/impressum" },
};

export default function ImpressumPage() {
  const o = SITE.operator;
  return (
    <div className="prose">
      <h1>Impressum</h1>

      <h2>Anbieter</h2>
      <p>
        {o.name}
        <br />
        {o.street}
        <br />
        {o.city}
      </p>
      <p>
        E-Mail: <a href={`mailto:${o.email}`}>{o.email}</a>
      </p>
      <p>
        Vorstandsvorsitzender: {o.chair}
        <br />
        {o.register}
        <br />
        Steuer-Nr.: {o.taxNumber}
      </p>
      <p>
        Deutschlandweite Prüferlaubnis für Genossenschaften erteilt durch das Niedersächsische Ministerium für
        Wirtschaft, Arbeit, Verkehr und Digitalisierung.
      </p>

      <h2>Verantwortlich für den Inhalt</h2>
      <p>
        {o.chair}, Anschrift wie oben (§ 18 Abs. 2 MStV).
      </p>

      <h2>Verbraucherstreitbeilegung</h2>
      <p>
        Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle im Sinne des Verbraucherstreitbeilegungsgesetzes (VSBG) teilzunehmen.
      </p>

      <h2>Haftung für Inhalte</h2>
      <p>
        Die Artikel im {SITE.name} werden sorgfältig erstellt und dienen der allgemeinen Information über die
        Rechtsform Genossenschaft. Sie sind keine Rechts- oder Steuerberatung und können eine Beratung im Einzelfall
        nicht ersetzen. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte übernehmen wir keine Gewähr.
      </p>

      <h2>Haftung für Links</h2>
      <p>
        Das {SITE.name} enthält Verweise auf Internetseiten Dritter, auf deren Inhalte wir keinen Einfluss haben. Für
        diese Inhalte ist stets der jeweilige Anbieter verantwortlich. Bei Bekanntwerden von Rechtsverletzungen
        entfernen wir solche Verweise umgehend.
      </p>

      <h2>Urheberrecht</h2>
      <p>
        Soweit nicht anders angegeben, liegen die Rechte an den Texten dieser Website beim {o.name}. Eine Übernahme
        von Inhalten über das gesetzlich erlaubte Maß hinaus bedarf der vorherigen Zustimmung.
      </p>
    </div>
  );
}
