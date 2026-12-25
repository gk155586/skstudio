import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cleanDistDir: true,
  poweredByHeader: false,
  allowedDevOrigins: ["10.140.223.174", "10.234.103.82", "0.0.0.0", "localhost"],
  images: {
    unoptimized: true,
    formats: ["image/webp"],
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  compress: true,
  productionBrowserSourceMaps: false,

  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: ["**/data/**", "**/node_modules/**"],
      };
    }
    return config;
  },

  async rewrites() {
    return [
      {
        source: "/index.php",
        destination: "/",
      },
      {
        source: "/:path*.php",
        destination: "/:path*.html",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/register",
        destination: "/login",
        permanent: false,
      },
      {
        source: "/services/themes",
        destination: "/services/theme",
        permanent: true,
      },
      {
        source: "/portfolio-mas2.php",
        destination: "/",
        permanent: true,
      },
      {
        source: "/portfolio-mas2.html",
        destination: "/",
        permanent: true,
      },
      {
        source: "/blog.php",
        destination: "/",
        permanent: true,
      },
      {
        source: "/blog.html",
        destination: "/",
        permanent: true,
      },
      {
        source: "/blog-details.php",
        destination: "/",
        permanent: true,
      },
      {
        source: "/blog-details.html",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/img/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
        has: [
          {
            type: "query",
            key: "v",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
