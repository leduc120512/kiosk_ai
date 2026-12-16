import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface TieuDeTrangProps {
  children: ReactNode;
  className?: string;
}

/**
 * Thẻ H1 DUY NHẤT của trang. Mỗi page gọi đúng MỘT lần (thường trong hero).
 * Cỡ chữ (rem, mobile / web): trang con 1.75 / 2.25, hero trang chủ 2 / 3, tiêu đề khối 1.5 / 1.875, thẻ con 1.125 đến 1.25.
 * Tiêu đề khối bên dưới dùng <TieuDeKhoi> (h2), thẻ con dùng h3.
 */
export function TieuDeTrang({ children, className }: TieuDeTrangProps) {
  return <h1 className={cn("text-[1.75rem] leading-tight sm:text-4xl", className)}>{children}</h1>;
}
