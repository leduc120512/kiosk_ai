"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Đăng ký plugin MỘT lần. Component chỉ import gsap từ file này.
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Điều kiện bật chuyển động cho gsap.matchMedia. Đặt ở lib/chuyen-dong (dùng chung với hình minh hoạ). */
export { CO_CHUYEN_DONG } from "./chuyen-dong";

export { gsap, ScrollTrigger, useGSAP };
