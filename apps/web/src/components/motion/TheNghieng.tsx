"use client";

import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CO_CHUYEN_DONG, gsap, useGSAP } from "@/lib/gsap";

interface TheNghiengProps {
  children: ReactNode;
  /** Class của mặt thẻ (nền, viền, đệm). Không dùng overflow-hidden: sẽ làm phẳng các lớp nổi. */
  className?: string;
  /** Góc nghiêng lớn nhất (độ), khi chuột ở mép thẻ. Thẻ nhiều chữ nên để nhỏ cho dễ đọc. */
  goc?: number;
  /** Lớp nằm dưới nội dung và được cắt theo góc bo của thẻ, vd vạch màu mép trên. */
  lopNen?: ReactNode;
}

/** Đo tốc độ khung hình lúc nghiêng: bỏ vài khung đầu, trung bình quá ngưỡng (ms/khung) thì coi là máy yếu. */
const KHUNG_BO_QUA = 4;
const KHUNG_DO = 24;
const NGUONG_CHAM = 26;
/** Máy yếu: đã thấy giật ở một thẻ thì mọi thẻ thôi nghiêng, tới khi tải lại trang. */
let mayYeu = false;

/**
 * Thẻ nghiêng 3D theo chuột (3D tilt), có quầng sáng đi theo con trỏ.
 * Phần tử con muốn nổi lên khi di chuột: thêm class `noi-3d` (nhẹ) hoặc `noi-3d-cao` (globals.css).
 * Vỏ ngoài đứng yên để nhận chuột, chỉ mặt thẻ bên trong nghiêng: nếu nghiêng chính phần tử nhận chuột
 * thì ở mép thẻ chuột vào ra liên tục và bị rung.
 * Chỉ đổi transform, opacity; quầng sáng là gradient, không dùng filter blur, để máy yếu không bị giật.
 * Màn cảm ứng: không chạy, thẻ đứng yên.
 * Máy yếu (không có GPU, ít nhân): tự đo lúc di chuột, giật thì tắt hiệu ứng, thẻ thành thẻ phẳng bình thường.
 */
export function TheNghieng({ children, className, goc = 5, lopNen }: TheNghiengProps) {
  const vo = useRef<HTMLDivElement>(null);
  const mat = useRef<HTMLDivElement>(null);
  const sang = useRef<HTMLDivElement>(null);
  const [tat, setTat] = useState(false);

  useGSAP(() => {
    if (tat) return;
    const v = vo.current;
    const m = mat.current;
    const s = sang.current;
    if (!v || !m || !s) return;

    const mm = gsap.matchMedia();
    mm.add(`${CO_CHUYEN_DONG} and (hover: hover) and (pointer: fine)`, () => {
      const nghieng = { duration: 0.6, ease: "power3" };
      const xoayX = gsap.quickTo(m, "rotationX", nghieng);
      const xoayY = gsap.quickTo(m, "rotationY", nghieng);
      const sangX = gsap.quickTo(s, "x", { duration: 0.3, ease: "power3" });
      const sangY = gsap.quickTo(s, "y", { duration: 0.3, ease: "power3" });

      /** Vị trí chuột trong thẻ, tính từ góc trên trái. */
      const viTri = (e: PointerEvent) => {
        const k = v.getBoundingClientRect();
        return { x: e.clientX - k.left, y: e.clientY - k.top, rong: k.width, cao: k.height };
      };
      let soKhung = 0;
      let tongMs = 0;
      const doKhung = (_giay: number, ms: number) => {
        if (++soKhung <= KHUNG_BO_QUA) return;
        tongMs += ms;
        if (soKhung < KHUNG_BO_QUA + KHUNG_DO) return;
        gsap.ticker.remove(doKhung);
        if (tongMs / KHUNG_DO > NGUONG_CHAM) {
          mayYeu = true;
          setTat(true);
        }
      };
      const vao = (e: PointerEvent) => {
        if (mayYeu) {
          setTat(true);
          return;
        }
        soKhung = 0;
        tongMs = 0;
        gsap.ticker.add(doKhung);
        // Đặt quầng sáng ngay dưới chuột, không cho nó trượt từ chỗ cũ tới.
        const { x, y } = viTri(e);
        sangX(x, x);
        sangY(y, y);
      };
      const di = (e: PointerEvent) => {
        const { x, y, rong, cao } = viTri(e);
        // Góc thẻ dưới con trỏ chìm xuống, như bị ấn.
        xoayY((x / rong - 0.5) * 2 * goc);
        xoayX((0.5 - y / cao) * 2 * goc);
        sangX(x);
        sangY(y);
      };
      const ra = () => {
        gsap.ticker.remove(doKhung);
        xoayX(0);
        xoayY(0);
      };

      v.addEventListener("pointerenter", vao);
      v.addEventListener("pointermove", di);
      v.addEventListener("pointerleave", ra);
      return () => {
        gsap.ticker.remove(doKhung);
        v.removeEventListener("pointerenter", vao);
        v.removeEventListener("pointermove", di);
        v.removeEventListener("pointerleave", ra);
      };
    });
  }, { dependencies: [goc, tat], revertOnUpdate: true });

  return (
    <div ref={vo} className={cn("relative h-full", !tat && "group/nghieng perspective-[62.5rem] hover:z-1")}>
      <div ref={mat} className={cn("relative h-full rounded-3xl transform-3d", className)}>
        {/* Bóng đổ vẽ sẵn, chỉ đổi độ mờ khi di chuột. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 shadow-2xl shadow-brand/25 transition-opacity duration-300 group-hover/nghieng:opacity-100"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          {lopNen}
          <div
            ref={sang}
            className="absolute -top-56 -left-56 size-112 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-brand)_16%,transparent),transparent)] opacity-0 transition-opacity duration-300 group-hover/nghieng:opacity-100"
          />
        </div>
        {children}
      </div>
    </div>
  );
}
