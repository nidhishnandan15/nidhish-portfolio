import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: true,
  typedRoutes: false,
  experimental: {
    optimizePackageImports: ["three"],
  },
};

export default nextConfig;
