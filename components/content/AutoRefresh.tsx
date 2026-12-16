"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Lädt die Seite alle paar Sekunden neu, solange ein Import läuft. */
export function AutoRefresh({ seconds = 6 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}
