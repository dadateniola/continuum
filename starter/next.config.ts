import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Unknown URLs must 404: partial prefetching would serve them with a 200
  partialPrefetching: false,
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
