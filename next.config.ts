import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  images: {
    // Pictures in public/ are sometimes replaced under the same name (new screenshots). The default keeps the
    // old optimised copy for four hours; one minute lets the new picture through quickly.
    minimumCacheTTL: 60,
  },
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

// Without this key the contact form cannot send. Warn at build time (locally and on Vercel).
if (process.env.npm_lifecycle_event === "build" && !process.env.NEXT_PUBLIC_WEB3FORMS_KEY) {
  console.warn(
    "NEXT_PUBLIC_WEB3FORMS_KEY is not set: the contact form will not send messages. " +
      "Add it to .env.local (local) or to the project's Environment Variables (Vercel).",
  );
}

export default nextConfig;
