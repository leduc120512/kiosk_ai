"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { CO_CHUYEN_DONG, gsap, ScrollSmoother, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { rem } from "@/lib/don-vi";

/** id khối form liên hệ ở trang chủ (KhoiLienHe). */
const ID_FORM_LIEN_HE = "lien-he";

/** Khoảng chừa cho header cố định khi cuộn tới một khối (trả px vì ScrollSmoother cần số px). */
function khoangChuaHeader(): number {
  const header = document.querySelector<HTMLElement>("[data-header-co-dinh]");
  return (header?.offsetHeight ?? rem(4)) + rem(0.5);
}

/** Cuộn mượt tới một phần tử: dùng ScrollSmoother nếu đang bật, không thì cuộn mượt của trình duyệt. */
export function cuonToi(dich: Element) {
  const s = ScrollSmoother.get();
  if (s) s.scrollTo(dich, true, `top ${khoangChuaHeader()}px`);
  else dich.scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * Cuộn mượt cả trang bằng GSAP ScrollSmoother (cách benhviendongtam.vn làm): cuộn có quán tính,
 * bấm link "#khoi" (kể cả "/#khoi" khi đang ở trang đó) thì trượt mượt tới khối.
 * Phần tử position fixed (header, toast, hộp thoại) PHẢI nằm NGOÀI thẻ này, vì nội dung bên trong bị transform.
 * Chạy trên mọi máy, kể cả máy bật "giảm chuyển động" (xem CO_CHUYEN_DONG trong lib/gsap).
 * Màn cảm ứng (không có chuột): KHÔNG bật, dùng cuộn gốc của máy cho vuốt mượt.
 */
export function CuonMuot({ children }: { children: ReactNode }) {
  const vo = useRef<HTMLDivElement>(null);
  const ruot = useRef<HTMLDivElement>(null);
  const duongDan = usePathname();

  useGSAP(() => {
    const mm = gsap.matchMedia();
    // Chỉ bật ở máy có chuột. Màn cảm ứng đã có vuốt quán tính gốc; ScrollSmoother chặn vuốt rồi tự cuộn bằng JS
    // nên trên điện thoại bị trễ, giật. Ở đó dùng cuộn gốc, link "#khoi" vẫn cuộn mượt nhờ scrollIntoView.
    mm.add(`${CO_CHUYEN_DONG} and (hover: hover) and (pointer: fine)`, () => {
      const s = ScrollSmoother.create({
        wrapper: vo.current,
        content: ruot.current,
        smooth: 1.2,
        normalizeScroll: false,
      });
      return () => s.kill();
    });
    return () => mm.revert();
  }, []);

  // Đổi trang: chiều cao nội dung đổi, tính lại ScrollTrigger (AOS, GSAP hiện dần).
  useEffect(() => {
    const hen = setTimeout(() => ScrollTrigger.refresh(), 50);
    return () => clearTimeout(hen);
  }, [duongDan]);

  // Bấm link tới một khối trong trang hiện tại: chặn nhảy cụt, cuộn mượt.
  // Riêng link tới form liên hệ ("#lien-he"): form ở xa (hơn 1 màn) hoặc ở trang khác thì mở popup liên hệ.
  useEffect(() => {
    const bam = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(a instanceof HTMLAnchorElement) || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !url.hash) return;
      if (url.hash === `#${ID_FORM_LIEN_HE}`) {
        const form = url.pathname === location.pathname ? document.getElementById(ID_FORM_LIEN_HE) : null;
        if (!form || Math.abs(form.getBoundingClientRect().top) > window.innerHeight) {
          e.preventDefault();
          useGiaoDienStore.getState().batLienHe();
          return;
        }
      }
      if (url.pathname !== location.pathname) return;
      const dich = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!dich) return;
      // Chặn ở pha capture: next/link thấy defaultPrevented nên không tự nhảy.
      e.preventDefault();
      cuonToi(dich);
      history.replaceState(history.state, "", url.hash);
    };
    document.addEventListener("click", bam, true);
    return () => document.removeEventListener("click", bam, true);
  }, []);

  return (
    <div ref={vo} id="smooth-wrapper">
      <div ref={ruot} id="smooth-content">
        {children}
      </div>
    </div>
  );
}
