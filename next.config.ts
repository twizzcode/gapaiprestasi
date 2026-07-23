import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  allowedDevOrigins: ["lvh.me", "*.lvh.me"],
  images: {
    localPatterns: [
      {
        pathname: "/api/files",
      },
      {
        pathname: "/icon/**",
        search: "",
      },
    ],
  },
}

export default nextConfig
