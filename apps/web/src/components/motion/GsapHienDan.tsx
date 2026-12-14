"use client";

import { useRef, type ReactNode } from "react";
import { CO_CHUYEN_DONG, gsap, useGSAP } from "@/lib/gsap";

interface GsapHienDanProps {
  children: ReactNode;
  /** Bộ chọn các phần tử con chạy lần lượt. */
  boChon?: string;
  className?: string;
}

/** Mẫu dùng GSAP + ScrollTrigger: các con hiện lần lượt khi cuộn tới. */
export function GsapHienDan({ children, boChon = "[data-hien]", className }: GsapHienDanProps) {
  const khung = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(CO_CHUYEN_DONG, () => {
        gsap.from(boChon, {
          y: "1.5rem",
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: { trigger: khung.current, start: "top 80%" },
        });
      });
    },
    { scope: khung },
  );

  return (
    <div ref={khung} className={className}>
      {children}
    </div>
  );
}
