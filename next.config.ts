import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.mozambiquehe.re",
      },
    ],
  },
};

export default nextConfig;
