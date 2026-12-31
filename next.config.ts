import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // Earlier addresses. Old links still land in the right place.
  async redirects() {
    return ["open-door-yoga.vercel.app", "opendooryoga.vercel.app"].map((value) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value }],
      destination: "https://opendooryogaglasgow.vercel.app/:path*",
      permanent: true,
    }));
  },
};

export default nextConfig;
