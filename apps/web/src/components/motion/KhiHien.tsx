"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface KhiHienProps {
  children: ReactNode;
  className?: string;
  /** Tên hình cho trình đọc màn hình. Không có thì hình bị ẩn khỏi trình đọc. */
  nhan?: string;
  /** Hình có nút bấm được: dùng role="group" thay cho "img", để trình đọc màn hình vẫn thấy các nút bên trong. */
  tuongTac?: boolean;
}

/**
 * Bọc hình minh hoạ: cuộn tới thì đặt data-xem="true" (con có class `hien-lan` hiện lần lượt, chỉ một lần),
 * ra khỏi màn thì data-chay="false" để dừng hoạt cảnh lặp (globals.css).
 */
export function KhiHien({ children, className, nhan, tuongTac = false }: KhiHienProps) {
  const khung = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = khung.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([muc]) => {
        if (!muc) return;
        el.dataset.chay = String(muc.isIntersecting);
        if (muc.isIntersecting) el.dataset.xem = "true";
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={khung}
      data-chay="false"
      className={className}
      {...(nhan ? { role: tuongTac ? "group" : "img", "aria-label": nhan } : { "aria-hidden": true })}
    >
      {children}
    </div>
  );
}
