import type { NextConfig } from "next";

// Same engine-relevant settings as the demo (next.config.ts at the root)
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: false, // true serves unknown URLs with a 200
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
