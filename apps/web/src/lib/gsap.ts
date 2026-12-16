"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Đăng ký plugin MỘT lần. Component chỉ import gsap từ file này.
// Hiện KHÔNG component nào dùng: GSAP + ScrollTrigger nặng khoảng 44 KB JS nén, đã bỏ khỏi trang (hiện dần dùng CSS,
// đường tiến trình 3 bước tự chạy bằng requestAnimationFrame). Cần lại cho hoạt cảnh phức tạp thì import ĐỘNG trong effect,
// đúng chỗ cần: `const { gsap } = await import("@/lib/gsap")`. Không import tĩnh ở component nằm trong layout hay đầu trang.
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Điều kiện bật chuyển động cho gsap.matchMedia. Đặt ở lib/chuyen-dong (dùng chung với hình minh hoạ). */
export { CO_CHUYEN_DONG } from "./chuyen-dong";

export { gsap, ScrollTrigger, useGSAP };
