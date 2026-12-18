import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
    staticGenerationRetryCount: 2,
    staticGenerationMinPagesPerWorker: 100,
  },
};

export default nextConfig;
