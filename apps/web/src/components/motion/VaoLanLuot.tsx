import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface VaoLanLuotProps {
  children: ReactNode;
  className?: string;
}

/**
 * Vào trang: các con trực tiếp hiện lần lượt từ dưới lên (đầu trang, hero). CSS thuần (`.vao-lan-luot` trong globals.css),
 * render ở server: chạy ngay từ khung hình đầu, không chờ JS, không nháy chữ lúc hydrate, không tải GSAP.
 * Chỉ dùng cho phần nằm trong màn đầu. Phần bên dưới, hiện khi cuộn tới: `data-aos="fade-up"` (HienKhiCuon).
 */
export function VaoLanLuot({ children, className }: VaoLanLuotProps) {
  return <div className={cn("vao-lan-luot", className)}>{children}</div>;
}
