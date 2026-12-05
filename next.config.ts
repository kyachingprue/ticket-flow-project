import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  typedRoutes: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ibb.co",
        pathname: "/**"
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**"
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-1570125909232-eb263c188f7e",
        search: "?auto=format&fit=crop&w=1200&q=85"
      }
    ]
  }
};
export default nextConfig;
