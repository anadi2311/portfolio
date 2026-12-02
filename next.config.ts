import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const withMDX = createMDX();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Required for the multi-stage Dockerfile (copies `.next/standalone`).
  // Vercel packages its own functions and fails on standalone output.
  output: process.env.VERCEL ? undefined : "standalone",
  experimental: {
    // Dev was flapping ERR_CONNECTION_REFUSED: Next restarts when heap nears
    // threshold while compiling large Learn MDX. Prefer a stable process.
    devMemoryThresholdRestart: false,
    webpackMemoryOptimizations: true,
  },
  // Keep PGlite off the bundler so Node fs + import.meta.url stay native.
  // prometheus-remote-write pulls node-fetch; keep both server-side only.
  serverExternalPackages: [
    "@electric-sql/pglite",
    "prometheus-remote-write",
    "node-fetch",
  ],
  transpilePackages: ["three", "meshline", "three-stdlib"],
  images: {
    qualities: [75, 82],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/learn/how-pm-begins",
        destination: "/learn/product/how-pm-begins",
        permanent: true,
      },
      {
        source: "/learn/how-to-read-pm",
        destination: "/learn/product/how-to-read-pm",
        permanent: true,
      },
      {
        source: "/learn/engineering/kafka",
        destination: "/learn/engineering/data-and-databases#kafka-the-event-bus",
        permanent: true,
      },
      {
        source: "/learn/engineering/clickhouse-analytics",
        destination:
          "/learn/engineering/data-and-databases#clickhouse-the-analytics-store",
        permanent: true,
      },
      {
        source: "/learn/engineering/terraform",
        destination: "/learn/engineering/platform-cloud",
        permanent: true,
      },
      {
        source: "/learn/engineering/platform-gcp",
        destination: "/learn/engineering/platform-cloud",
        permanent: true,
      },
    ];
  },
};

export default withMDX(nextConfig);
