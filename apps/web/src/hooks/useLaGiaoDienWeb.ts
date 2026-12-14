"use client";

import { useSyncExternalStore } from "react";
import { MEDIA_GIAO_DIEN_WEB } from "@kiosk-web/shared/utils";

const dangKy = (bao: () => void) => {
  const mq = window.matchMedia(MEDIA_GIAO_DIEN_WEB);
  mq.addEventListener("change", bao);
  return () => mq.removeEventListener("change", bao);
};

/**
 * true khi màn >= md (GIAO DIỆN WEB), false khi là GIAO DIỆN MOBILE.
 * Lúc render server luôn trả false: HTML đầu tiên là bản mobile (nhẹ, đủ nội dung cho SEO),
 * lên trình duyệt màn lớn mới nâng cấp sang bản web (vd Swiper).
 * Chỉ dùng khi phải đổi CẤU TRÚC; đổi bố cục thường thì dùng class `md:` trong CSS.
 */
export function useLaGiaoDienWeb(): boolean {
  return useSyncExternalStore(
    dangKy,
    () => window.matchMedia(MEDIA_GIAO_DIEN_WEB).matches,
    () => false,
  );
}
