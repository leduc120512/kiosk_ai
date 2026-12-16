"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Cuộn lệch ít hơn mức này (px) thì bỏ qua, để header không nháy khi tay rung trên touchpad. */
const NGUONG = 8;

/**
 * Vỏ <header> cố định: cuộn xuống thì trượt lên khuất, cuộn lên thì hiện lại (kiểu vietdung.com.vn).
 * Luôn hiện khi: còn ở gần đầu trang, đang mở menu hoặc ô tìm kiếm (nút trong header có aria-expanded="true"),
 * hoặc đang dùng bàn phím trong header. Ghi `data-header-an` lên <html> để phần tử bám header dịch theo (`header-an:`).
 * Nội dung header vẫn render ở server, chỉ vỏ này là client.
 */
export function VoHeader({ children, className }: { children: ReactNode; className?: string }) {
  const vo = useRef<HTMLElement>(null);
  const [an, setAn] = useState(false);

  useEffect(() => {
    const h = vo.current;
    if (!h) return;
    let yTruoc = window.scrollY;
    let khung = 0;
    const capNhat = () => {
      khung = 0;
      const y = window.scrollY;
      const lech = y - yTruoc;
      if (Math.abs(lech) < NGUONG) return;
      yTruoc = y;
      const phaiHien =
        y < h.offsetHeight || h.querySelector('[aria-expanded="true"]') !== null || h.querySelector(":focus-visible") !== null;
      setAn(!phaiHien && lech > 0);
    };
    const khiCuon = () => {
      if (!khung) khung = requestAnimationFrame(capNhat);
    };
    window.addEventListener("scroll", khiCuon, { passive: true });
    return () => {
      window.removeEventListener("scroll", khiCuon);
      cancelAnimationFrame(khung);
    };
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-header-an", an);
  }, [an]);

  return (
    <header
      ref={vo}
      // Tab bàn phím vào header lúc đang ẩn thì hiện lại.
      onFocus={() => setAn(false)}
      className={cn("transition-transform duration-300 ease-out motion-reduce:transition-none", an && "-translate-y-full", className)}
    >
      {children}
    </header>
  );
}
