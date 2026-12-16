"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Chờ một khoảng thời gian (ms), dùng trong kịch bản hoạt cảnh. */
export const cho = (ms: number) => new Promise<void>((xong) => setTimeout(xong, ms));

/** Kịch bản một vòng hoạt cảnh. `conChay()` trả false khi phải dừng (khối ra khỏi màn, gỡ component). */
export type KichBan = (conChay: () => boolean) => Promise<void>;

/**
 * Lặp kịch bản hoạt cảnh khi khối hiện trên màn (từ 30% diện tích), ra khỏi màn thì dừng.
 * `banTinh()` giữ lại để bật lại chế độ giảm chuyển động khi cần (xem CO_CHUYEN_DONG trong lib/chuyen-dong).
 * Mỗi vòng kịch bản PHẢI có ít nhất một lần `await cho(...)` để không lặp nghẽn.
 */
export function useHoatCanhKhiHien(khung: RefObject<HTMLElement | null>, kichBan: KichBan, banTinh: () => void) {
  const kb = useRef(kichBan);
  const bt = useRef(banTinh);
  useEffect(() => {
    kb.current = kichBan;
    bt.current = banTinh;
  });

  useEffect(() => {
    const el = khung.current;
    if (!el) return;
    let dangChay = false;
    let luot = 0;
    const io = new IntersectionObserver(
      ([muc]) => {
        if (!muc) return;
        if (muc.isIntersecting && !dangChay) {
          dangChay = true;
          const cuaToi = ++luot;
          const conChay = () => dangChay && cuaToi === luot;
          void (async () => {
            while (conChay()) await kb.current(conChay);
          })();
        } else if (!muc.isIntersecting && dangChay) {
          dangChay = false;
          luot++;
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      dangChay = false;
      luot++;
    };
  }, [khung]);
}
