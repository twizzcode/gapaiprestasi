import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["lvh.me", "*.lvh.me", "gapaiprestasi.id", "*.gapaiprestasi.id"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.gapaiprestasi.id",
      },
      {
        protocol: "https",
        hostname: "image.gerbangprestasi.my.id",
      }
    ],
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
