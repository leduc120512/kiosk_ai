"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import AOS from "aos";
import "aos/dist/aos.css";

/**
 * Khởi tạo AOS một lần ở layout. Dùng cho hiệu ứng xuất hiện ĐƠN GIẢN:
 *   <div data-aos="fade-up">...</div>
 * Hoạt cảnh phức tạp (timeline, cuộn ghim) thì dùng GSAP (src/lib/gsap.ts).
 */
export function AosKhoiTao() {
  const duongDan = usePathname();

  useEffect(() => {
    AOS.init({ duration: 600, easing: "ease-out-cubic", once: true, offset: 60 });
  }, []);

  // Đổi trang thì quét lại phần tử mới.
  useEffect(() => {
    AOS.refreshHard();
  }, [duongDan]);

  return null;
}
