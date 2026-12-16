"use client";

import type { ReactNode } from "react";
import { useGiaoDien } from "@/hooks/useGiaoDien";
import { cn } from "@/lib/cn";

interface ChiManHinhProps {
  children: ReactNode;
  className?: string;
}

/**
 * Nội dung chỉ có ở một giao diện, dùng khi hai bản khác hẳn cấu trúc (chỉ khác bố cục thì dùng class `sm:`).
 * CSS quyết định ẩn hiện từ khung hình đầu; lên trình duyệt thì gỡ hẳn bản thừa để hoạt cảnh của nó không chạy ngầm.
 */
export function ChiMobile({ children, className }: ChiManHinhProps) {
  if (useGiaoDien() === "web") return null;
  return <div className={cn(className, "sm:hidden")}>{children}</div>;
}

/** Mặc định là khối thường. Cần kiểu hiển thị khác thì truyền vd `sm:contents`, `sm:grid`. */
export function ChiWeb({ children, className }: ChiManHinhProps) {
  if (useGiaoDien() === "mobile") return null;
  return <div className={cn("hidden sm:block", className)}>{children}</div>;
}
