import { publicClient } from "@/lib/supabase/public";
import { supabaseConfigured } from "@/lib/site";

/** Liefert eine im Backend hochgeladene Schriftdatei aus. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!supabaseConfigured || !/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });

  const { data } = await publicClient().from("fonts").select("data").eq("id", id).maybeSingle();
  if (!data) return new Response(null, { status: 404 });

  return new Response(Buffer.from(data.data as string, "base64"), {
    headers: {
      "Content-Type": "font/woff2",
      // Die Adresse enthält die Kennung der Datei; der Inhalt ändert sich nie.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
