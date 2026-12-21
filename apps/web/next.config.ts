import type { NextConfig } from "next";

// App quản trị (apps/admin) chạy sau lưng, khách chỉ thấy một địa chỉ: <web>/quan-tri, như /wp-admin của WordPress.
const QUAN_TRI_URL = (process.env.QUAN_TRI_URL || "http://localhost:3060").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // Gói dùng chung viết bằng TS thuần, Next tự biên dịch.
  transpilePackages: ["@kiosk-ai/shared"],
  poweredByHeader: false,
  images: {
    // Dự án chỉ dùng webp: ảnh gốc đã là .webp, next/image cũng trả webp.
    formats: ["image/webp"],
    deviceSizes: [480, 640, 768, 1024, 1280, 1536, 1920],
    // Ảnh từ máy chủ lưu file (khi có backend): thêm hostname vào đây.
    remotePatterns: [],
  },
  async rewrites() {
    return [
      { source: "/quan-tri", destination: `${QUAN_TRI_URL}/quan-tri` },
      { source: "/quan-tri/:duong*", destination: `${QUAN_TRI_URL}/quan-tri/:duong*` },
    ];
  },
  async headers() {
    return [
      {
        // Ảnh, font tĩnh trong public: cache dài.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Video: cache dài như ảnh, thay video thì đổi tên file.
        source: "/video/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
