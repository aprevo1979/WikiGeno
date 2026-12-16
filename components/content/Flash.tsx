/** Zeigt die Rückmeldung einer Aktion an (?ok=… oder ?fehler=… in der Adresse). */
export function Flash({ params }: { params: { ok?: string; fehler?: string } }) {
  if (params.fehler) {
    return (
      <p className="notice error" role="alert">
        {params.fehler === "rechte" ? "Dafür braucht es Administratorrechte." : params.fehler}
      </p>
    );
  }
  if (params.ok) {
    return (
      <p className="notice success" role="status">
        {params.ok}
      </p>
    );
  }
  return null;
}

export type FlashParams = Promise<{ ok?: string; fehler?: string }>;
