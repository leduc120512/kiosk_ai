import type { NextConfig } from "next";

// App quản trị (apps/admin) chạy sau lưng, khách chỉ thấy một địa chỉ: <web>/quan-tri, như /wp-admin của WordPress.
// Máy thật có nginx thì nginx chuyển thẳng /quan-tri sang app quản trị (deploy/nginx.conf.example), không đi qua web.
const QUAN_TRI_URL = (process.env.QUAN_TRI_URL || "http://localhost:3060").replace(/\/$/, "");

// Ảnh tải lên ở quản trị do backend phát ở <NEXT_PUBLIC_API_URL>/anh/... (TIEN_TO_KHO_ANH trong @kiosk-ai/shared/utils).
const API = process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")) : null;
const ANH_BACKEND = API
  ? [{ protocol: API.protocol === "https:" ? ("https" as const) : ("http" as const), hostname: API.hostname, port: API.port, pathname: `${API.pathname}/anh/**` }]
  : [];
// Next 16 mặc định không tối ưu ảnh từ địa chỉ trong máy (chống SSRF). Chỉ mở khi chính địa chỉ backend đã khai là máy này
// (máy dev); remotePatterns ở trên vẫn chỉ cho đúng đường ảnh của backend.
const BACKEND_TRONG_MAY = API ? ["localhost", "127.0.0.1", "[::1]"].includes(API.hostname) : false;

const nextConfig: NextConfig = {
  // Gói dùng chung viết bằng TS thuần, Next tự biên dịch.
  transpilePackages: ["@kiosk-ai/shared"],
  poweredByHeader: false,
  // Trang 404 cho đường dẫn lạ: src/app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  images: {
    // Dự án chỉ dùng webp: ảnh gốc đã là .webp, next/image cũng trả webp.
    formats: ["image/webp"],
    deviceSizes: [480, 640, 768, 1024, 1280, 1536, 1920],
    // Ảnh giao diện nằm trong public/images; ảnh tải lên ở quản trị lấy từ backend.
    remotePatterns: ANH_BACKEND,
    dangerouslyAllowLocalIP: BACKEND_TRONG_MAY,
  },
  async redirects() {
    // Tên video cũ (bản nháp, link đã gửi) thì mở bản đang dùng: 6 video giải pháp bản có tiếng, video một phút đổi thành video giới thiệu.
    return [
      {
        source:
          "/video/:ten(ai-doc-chung-tu|ai-rieng-tren-du-lieu-rieng|chatbot-da-kenh|kiosk-ai-tu-phuc-vu|tro-ly-ai-trong-phan-mem|tu-dong-hoa-quy-trinh).mp4",
        destination: "/video/:ten-co-tieng.mp4",
        permanent: false,
      },
      {
        source: "/video/:ten(kiosk-ai-mot-phut|kiosk-ai-mot-phut-co-tieng).mp4",
        destination: "/video/kiosk-ai-gioi-thieu-co-tieng.mp4",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    // Phải là beforeFiles. Trên Vercel, rewrite thường (afterFiles) chạy SAU bước đổi đường của yêu cầu RSC theo header:
    // "/quan-tri/bai-viet" tải trước thành "/quan-tri/bai-viet.segments/_tree.segment", app quản trị không có đường đó nên trả 404.
    return {
      beforeFiles: [
        { source: "/quan-tri", destination: `${QUAN_TRI_URL}/quan-tri` },
        { source: "/quan-tri/:duong*", destination: `${QUAN_TRI_URL}/quan-tri/:duong*` },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        // Ảnh trong public: nhớ 1 ngày. Không đặt "immutable" 1 năm: Next gắn đầu này cả cho 404, ảnh mới mở sớm một lần là máy khách nhớ lỗi cả năm.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      },
      {
        // Video: như ảnh, thay video thì đổi tên file.
        source: "/video/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
      },
    ];
  },
};

export default nextConfig;
