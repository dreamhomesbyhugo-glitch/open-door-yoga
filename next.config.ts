import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // The first address had dashes in it. Old links still land in the right place.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "open-door-yoga.vercel.app" }],
        destination: "https://opendooryoga.vercel.app/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
