import type { NextConfig } from "next";
import { createMDX } from "fumadocs-mdx/next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: '/docs/:slug*.md', destination: '/llms.mdx/docs/:slug*/content.md' }];
  },
  async redirects() {
    return [
      // Consolidate seasonal links onto the permanent product URL.
      {
        source: "/16competitive/halloween2026",
        destination: "/16competitive",
        permanent: true,
      },
      {
        source: "/1.6competitive",
        destination: "/16competitive",
        permanent: true,
      },
    ];
  },
};

export default createMDX()(nextConfig);
