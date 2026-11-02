import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Seasonal campaign: remove this exact-match redirect to restore the original page.
      {
        source: "/16competitive",
        destination: "/16competitive/halloween2026",
        permanent: false,
      },
      {
        source: "/1.6competitive",
        destination: "/16competitive",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
