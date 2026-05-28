import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone", // Required for Node.js/VPS deployment
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "30mb",
    },
  },
}

export default nextConfig
