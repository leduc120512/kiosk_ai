"use client";

import { useGiaoDien } from "./useGiaoDien";

/**
 * true khi màn >= sm (GIAO DIỆN WEB), false khi là GIAO DIỆN MOBILE.
 * Lúc render server luôn trả false: HTML đầu tiên là bản mobile (nhẹ, đủ nội dung cho SEO),
 * lên trình duyệt màn lớn mới nâng cấp sang bản web (vd Swiper).
 * Chỉ dùng khi phải đổi CẤU TRÚC; đổi bố cục thường thì dùng class `sm:` trong CSS.
 */
export const useLaGiaoDienWeb = (): boolean => useGiaoDien() === "web";
