import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NOTE: Removed 'output: export' to enable API routes for Vercel deployment
  // Static export was used for S3/CloudFront but Vercel handles Next.js natively
  images: {
    unoptimized: true
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;