import type { Metadata } from "next";
import { DesignForm } from "@/components/content/DesignForm";
import { Flash, type FlashParams } from "@/components/content/Flash";
import { deleteFont, uploadFont } from "@/lib/content/actions";
import { requireAdmin } from "@/lib/content/guard";
import { getFonts, getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Design" };

export default async function DesignPage({ searchParams }: { searchParams: FlashParams }) {
  const params = await searchParams;
  await requireAdmin();
  const [settings, fonts] = await Promise.all([getSettings(), getFonts()]);

  return (
    <>
      <h1>Design</h1>
      <p className="muted">
        Farben, Schriften und Aufbau der gesamten Website. Die Voreinstellung entspricht dem Aussehen von Wikipedia.
      </p>
      <Flash params={params} />
      {/* key: nach dem Speichern mit den neuen Werten neu aufbauen */}
      <DesignForm key={JSON.stringify(settings)} settings={settings} fonts={fonts} />

      <h2>Eigene Schriftarten</h2>
      <p className="muted">
        Hochgeladene Schriften liegen auf dem eigenen Server und stehen danach oben in der Auswahl. Bitte nur Schriften
        hochladen, deren Lizenz die Verwendung im Web erlaubt.
      </p>
      {fonts.length > 0 && (
        <table className="table">
          <tbody>
            {fonts.map((font) => (
              <tr key={font.id}>
                <td>{font.name}</td>
                <td>
                  <form action={deleteFont} className="inline-form">
                    <input type="hidden" name="id" value={font.id} />
                    <button className="button small danger" type="submit">
                      Löschen
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <form className="form" action={uploadFont} style={{ marginTop: "1rem" }}>
        <div className="field-grid">
          <label>
            Schriftdatei (WOFF2)
            <span className="hint">Bis 1,5 MB.</span>
            <input type="file" name="file" accept=".woff2,font/woff2" required />
          </label>
          <label>
            Name in der Auswahl
            <span className="hint">Leer lassen: der Dateiname wird verwendet.</span>
            <input type="text" name="name" />
          </label>
        </div>
        <div className="row">
          <button className="button secondary" type="submit">
            Schrift hochladen
          </button>
        </div>
      </form>
    </>
  );
}
