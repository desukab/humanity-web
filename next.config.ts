import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // All arithmetic runs client-side; every route is static content.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
