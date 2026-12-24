import type { NextConfig } from "next";
import { createMDX } from "fumadocs-mdx/next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/vault",
          has: [{ type: "query", key: "tab", value: "messages" }],
          destination: "/sms/inbox",
        },
        // One page with three tabs. /sms/inbox keeps serving it too: installed pAutofill
        // extensions and the desktop apps open that address and check for it.
        { source: "/vault/:tab(passwords|authenticator|sms)", destination: "/sms/inbox?tab=:tab" },
      ],
      afterFiles: [{ source: "/docs/:slug*.md", destination: "/llms.mdx/docs/:slug*/content.md" }],
      fallback: [],
    };
  },
  async redirects() {
    return [
      ...["chrome", "firefox"].map((browser) => ({
        source: `/downloads/pautofill/pautofill-${browser}.zip`,
        destination: `https://github.com/Papamo-Development/pAutofill/releases/download/extension-v0.8.6/pautofill-${browser}.zip`,
        permanent: false,
      })),
      ...["linux-x86_64", "source"].map((variant) => ({
        source: `/downloads/pautofill/receiver-1.0.0-${variant}.tar.gz`,
        destination: `https://github.com/Papamo-Development/pAutofill/releases/download/receiver-v1.0.0/receiver-1.0.0-${variant}.tar.gz`,
        permanent: true,
      })),
      // Consolidate seasonal links onto the permanent product URL.
      {
        source: "/16competitive/halloween2026",
        destination: "/16competitive",
        permanent: true,
      },
      // The docs split into one section per product.
      { source: "/docs/papamo-sms", destination: "/docs/sms", permanent: true },
      { source: "/sms", destination: "/vault/sms", permanent: false },
      { source: "/vault/authenticators", destination: "/vault/authenticator", permanent: true },
      { source: "/pvault", destination: "/vault", permanent: true },
      { source: "/docs/setup", destination: "/docs/16competitive/setup", permanent: true },
      { source: "/docs/setup.md", destination: "/docs/16competitive/setup.md", permanent: true },
      { source: "/docs/papamovgui2/:path*", destination: "/docs/16competitive/papamovgui2/:path*", permanent: true },
      { source: "/docs/papamovgui2", destination: "/docs/16competitive/papamovgui2", permanent: true },
      { source: "/docs/cosmetics/:path*", destination: "/docs/16competitive/cosmetics/:path*", permanent: true },
      {
        source: "/1.6competitive",
        destination: "/16competitive",
        permanent: true,
      },
    ];
  },
};

export default createMDX()(nextConfig);
