import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Server Actions require a server; static export disabled
  images: {
    unoptimized: true,
  },
  typescript: {
    // ignoreBuildErrors: true,
  },
};

export default nextConfig;
