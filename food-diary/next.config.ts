import type { NextConfig } from "next";
import createSerwistPlugin from "@serwist/next";

const withSerwist = createSerwistPlugin({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
  cacheOnNavigation: true,
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  turbopack: {},
};

export default withSerwist(nextConfig);
