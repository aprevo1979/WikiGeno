import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Die Seite soll nur unter einer Adresse erreichbar sein: www leitet dauerhaft
  // auf die Hauptadresse um, sonst sehen Suchmaschinen jede Seite doppelt.
  async redirects() {
    const host = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://wikigeno.de").host;
    if (host.startsWith("www.") || host.startsWith("localhost")) return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: `www.${host}` }],
        destination: `https://${host}/:path*`,
        permanent: true,
      },
    ];
  },
  experimental: {
    // PDF-Uploads im Backend (/content/import) sind größer als die üblichen 1 MB.
    serverActions: { bodySizeLimit: "30mb" },
    proxyClientMaxBodySize: "30mb",
  },
};

export default nextConfig;
