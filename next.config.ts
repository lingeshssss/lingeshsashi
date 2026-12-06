import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 75 is the Next.js default; 90 is used for photographs so the gallery
    // keeps fine detail and natural tonality.
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
