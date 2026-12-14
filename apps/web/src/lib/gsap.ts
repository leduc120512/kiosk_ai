"use client";

import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Đăng ký plugin MỘT lần. Component chỉ import gsap từ file này.
gsap.registerPlugin(ScrollTrigger, ScrollSmoother, useGSAP);

/**
 * Điều kiện bật chuyển động cho gsap.matchMedia.
 * Chủ site muốn animation chạy trên mọi máy, kể cả máy tắt "Hiệu ứng hoạt ảnh" của Windows
 * (máy đó báo prefers-reduced-motion: reduce), nên dùng "all". Muốn tôn trọng lại cài đặt đó
 * thì đổi thành "(prefers-reduced-motion: no-preference)".
 */
export const CO_CHUYEN_DONG = "all";

export { gsap, ScrollSmoother, ScrollTrigger, useGSAP };
