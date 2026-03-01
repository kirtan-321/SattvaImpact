import type { NextConfig } from "next";
import path from "path";
import { config } from "dotenv";

// Resolve .env from repo root (relative to this config file), so it works from any cwd
config({ path: path.resolve(__dirname, "../../.env") });

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/ui", "@sattva/config"],
  output: "standalone",
  webpack: (config, { dir }) => {
    const nextAuthPath = path.join(dir ?? process.cwd(), "node_modules", "next-auth");
    config.resolve.alias = {
      ...config.resolve.alias,
      "next-auth": nextAuthPath,
    };
    return config;
  },
};

export default nextConfig;