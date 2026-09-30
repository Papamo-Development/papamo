import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/1.6competitive",
        destination: "/16competitive",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
