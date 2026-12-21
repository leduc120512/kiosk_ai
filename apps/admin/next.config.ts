import type { NextConfig } from "next";
import { DUONG_GOC } from "./src/lib/duong-goc";

// Trang quản trị chỉ được nhúng trong chính nó và LONGDO (nếu khai LONGDO_URL), chống bấm lừa qua khung ẩn.
const NHUNG_DUOC = ["'self'", process.env.LONGDO_URL ?? ""].filter(Boolean).join(" ");

// Host của web khách: trình duyệt mở quản trị qua đó (web chuyển tiếp /quan-tri sang app này), nên server action đến từ host ấy.
const HOST_WEB = (process.env.WEB_HOST || "localhost:3050").split(",").map((h) => h.trim()).filter(Boolean);

const nextConfig: NextConfig = {
  // Chạy dưới /quan-tri của web khách, một địa chỉ chung như WordPress.
  basePath: DUONG_GOC,
  // Gói dùng chung viết bằng TS thuần, Next tự biên dịch.
  transpilePackages: ["@kiosk-ai/shared"],
  poweredByHeader: false,
  // Bỏ nút "N" của Next ở góc màn khi chạy dev.
  devIndicators: false,
  images: { formats: ["image/webp"] },
  experimental: {
    // Tải ảnh lên tối đa 1 MB (luật ảnh của web) cộng phần đầu multipart.
    serverActions: { bodySizeLimit: "1.2mb", allowedOrigins: HOST_WEB },
  },
  // Đầu bảo mật cơ bản (như helmet ở ERP Long Đỗ).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Content-Security-Policy", value: `frame-ancestors ${NHUNG_DUOC}` },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
