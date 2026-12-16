import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/train", destination: "/", permanent: false },
      { source: "/hub", destination: "/", permanent: false },
      { source: "/drills", destination: "/", permanent: false },
      { source: "/disclaimer", destination: "/", permanent: false },
      { source: "/feedback/:id", destination: "/drills/:id", permanent: false },
      { source: "/tools", destination: "/toolkit", permanent: false },
      { source: "/checklist", destination: "/toolkit#checklist", permanent: false },
      { source: "/sources", destination: "/toolkit#sources", permanent: false },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
