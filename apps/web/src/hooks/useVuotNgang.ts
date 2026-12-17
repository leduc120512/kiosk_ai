"use client";

import { useRef, useState, type MouseEvent, type PointerEvent } from "react";

/** Ngón tay, chuột đi ngang quá mức này (px) mới tính là vuốt, dưới mức đó vẫn là bấm. */
const NGUONG_VUOT = 8;
/** Thả ra thì đổi khi đã kéo đủ xa (px), hoặc hất nhanh (px mỗi ms) dù kéo ngắn. */
const DU_XA = 48;
const DU_NHANH = 0.35;
/** Nội dung chỉ đi theo tay tới mức này (px). */
const KEO_TOI_DA = 120;

interface LanVuot {
  id: number;
  x: number;
  y: number;
  luc: number;
  dangKeo: boolean;
}

/**
 * Vuốt ngang để đổi mục, cho khối tab chồng các phần lên nhau (không có thanh cuộn ngang). Cảm ứng: vuốt; chuột: giữ và kéo.
 * Gắn `...xuLy` vào khung ngoài, kèm class `touch-pan-y select-none` để vuốt dọc vẫn cuộn trang và kéo chuột không bôi đen chữ.
 * Trong lúc kéo, khung có biến CSS `--keo` (px, có dấu) để phần tử bên trong dịch theo tay.
 * @param khiDoi nhận 1 (vuốt sang trái, tới mục kế) hoặc -1 (vuốt sang phải, về mục trước).
 */
export function useVuotNgang(khiDoi: (huong: 1 | -1) => void) {
  const lan = useRef<LanVuot | null>(null);
  const vuaKeo = useRef(false);
  const [dangKeo, datDangKeo] = useState(false);

  const ketThuc = (e: PointerEvent<HTMLElement>, doi: boolean) => {
    const l = lan.current;
    if (!l || l.id !== e.pointerId) return;
    lan.current = null;
    if (!l.dangKeo) return;
    e.currentTarget.style.removeProperty("--keo");
    datDangKeo(false);
    // Thả tay ngay trên một nút thì trình duyệt còn bắn thêm click: bỏ click đó.
    vuaKeo.current = true;
    setTimeout(() => {
      vuaKeo.current = false;
    });
    const dx = e.clientX - l.x;
    const nhanh = Math.abs(dx) / Math.max(1, e.timeStamp - l.luc) > DU_NHANH;
    if (doi && (Math.abs(dx) > DU_XA || (nhanh && Math.abs(dx) > NGUONG_VUOT * 2))) khiDoi(dx < 0 ? 1 : -1);
  };

  const xuLy = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (!e.isPrimary || e.button !== 0) return;
      lan.current = { id: e.pointerId, x: e.clientX, y: e.clientY, luc: e.timeStamp, dangKeo: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const l = lan.current;
      if (!l || l.id !== e.pointerId) return;
      // Nhả chuột ở ngoài khung khi chưa kịp tính là vuốt.
      if (e.buttons === 0) {
        lan.current = null;
        return;
      }
      const dx = e.clientX - l.x;
      if (!l.dangKeo) {
        const dy = Math.abs(e.clientY - l.y);
        if (dy > NGUONG_VUOT && dy > Math.abs(dx)) {
          lan.current = null;
          return;
        }
        if (Math.abs(dx) < NGUONG_VUOT) return;
        l.dangKeo = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        datDangKeo(true);
      }
      e.currentTarget.style.setProperty("--keo", `${Math.max(-KEO_TOI_DA, Math.min(KEO_TOI_DA, dx))}px`);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => ketThuc(e, true),
    // Trình duyệt giành lấy để cuộn dọc.
    onPointerCancel: (e: PointerEvent<HTMLElement>) => ketThuc(e, false),
    onClickCapture: (e: MouseEvent<HTMLElement>) => {
      if (!vuaKeo.current) return;
      e.preventDefault();
      e.stopPropagation();
    },
  };

  return { dangKeo, xuLy };
}
