"use client";

import { useRef, type ReactNode } from "react";
import { useTuChuyenSlide } from "@/hooks/useTuChuyenSlide";
import { HangCham } from "./HangCham";

interface DaiVuotProps {
  /** Tên dải cho trình đọc màn hình. */
  nhan: string;
  /** Tên từng thẻ, đọc ở chấm trang. */
  ten: string[];
  /** HTML bất kỳ, bên trong có ĐÚNG MỘT phần tử mang `data-ray` (ul, ol, tbody...) với class LOP_RAY; mỗi con trực tiếp là một thẻ. */
  children: ReactNode;
  className?: string;
}

/**
 * Dải vuốt ngang ở mobile có chấm trang, KHÔNG tự chuyển: dùng cho nội dung phải đọc kỹ (trang chính sách).
 * Khác DaiSlide: thẻ cuộn do nơi gọi tự dựng, nên giữ được đúng thẻ HTML (danh sách, hàng của bảng).
 */
export function DaiVuot({ nhan, ten, children, className }: DaiVuotProps) {
  const ray = useRef<HTMLElement | null>(null);
  const { dang, chon } = useTuChuyenSlide({ ray, khoang: 0 });

  return (
    <div
      ref={(el) => {
        ray.current = el?.querySelector<HTMLElement>("[data-ray]") ?? null;
      }}
      role="group"
      aria-label={nhan}
      className={className}
    >
      {children}
      <HangCham ten={ten} dang={dang} chon={chon} className="-mb-2 print:hidden" />
    </div>
  );
}
