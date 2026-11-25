import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    '*.trycloudflare.com',
    '*.loca.lt',
    '*.ngrok-free.app',
    '*.ngrok-free.dev',
    '192.168.*.*',
    '10.*.*.*',
  ],
  experimental: {
    serverActions: {
      allowedOrigins: [
        'localhost:3000',
        '*.trycloudflare.com',
        '*.loca.lt',
        '*.ngrok-free.app',
        '*.ngrok-free.dev',
        '192.168.*.*',
        '10.*.*.*',
      ],
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
