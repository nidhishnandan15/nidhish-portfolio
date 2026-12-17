import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: true,
  typedRoutes: false,
  experimental: {
    optimizePackageImports: ["three"],
  },
  // The site went from eight pages to four. Old links keep working.
  async redirects() {
    return [
      { source: "/ai", destination: "/work/?practice=ai", permanent: true },
      { source: "/capabilities", destination: "/about/#capabilities", permanent: true },
      { source: "/methodology", destination: "/about/#methodology", permanent: true },
      { source: "/method", destination: "/about/#methodology", permanent: true },
      { source: "/experience", destination: "/about/#experience", permanent: true },
      { source: "/resume", destination: "/about/#resume", permanent: true },
    ];
  },
};

export default nextConfig;
