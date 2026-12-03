import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async headers() {
    return [{
      source: "/win.ps1",
      headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
    }];
  },
};

export default nextConfig;
