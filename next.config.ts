import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/tasks",
        destination: "/",
        permanent: false,
      },
      {
        source: "/tasks/:path*",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
