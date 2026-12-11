import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets friends load the dev server through an ngrok tunnel.
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev", "*.ngrok.app"],
  // A local Supabase stack is only reachable from this machine; lib/supabase.ts sends browsers here.
  async rewrites() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    return /^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url)
      ? [{ source: "/supabase/:path*", destination: `${url}/:path*` }]
      : [];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
