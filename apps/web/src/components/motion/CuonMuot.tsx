"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { taiHopLienHe } from "@/components/layout/CacHopTaiSau";

/** id khối form liên hệ ở trang chủ (KhoiLienHe). */
const ID_FORM_LIEN_HE = "lien-he";

/** Bộ cuộn mượt đang chạy; null ở màn cảm ứng (dùng cuộn gốc của máy). */
let lenis: Lenis | null = null;

/** Cuộn mượt tới một phần tử. Khoảng chừa cho header lấy từ scroll-padding-top của html (globals.css). */
export function cuonToi(dich: HTMLElement) {
  if (lenis) lenis.scrollTo(dich, { duration: 1 });
  else dich.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Cuộn mượt trang tới vị trí y (px từ đầu trang). */
export function cuonToiViTri(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

/** Cuộn mượt lên đầu trang. */
export const cuonLenDau = () => cuonToiViTri(0);

/**
 * Cuộn mượt cả trang bằng Lenis, và bấm link "#khoi" (kể cả "/#khoi" khi đang ở trang đó) thì trượt mượt tới khối.
 * Lenis chỉ làm mượt VỊ TRÍ thanh cuộn thật, trang vẫn cuộn gốc nên nhẹ. KHÔNG dùng GSAP ScrollSmoother:
 * nó dịch cả trang bằng transform ở từng khung hình, máy yếu cuộn chỉ còn khoảng 18 FPS.
 * Cần có vì máy tắt "Hiệu ứng hoạt ảnh" của Windows thì trình duyệt bỏ cuộn mượt gốc, lăn chuột nhảy từng nấc như bị giật.
 */
export function CuonMuot() {
  useEffect(() => {
    // Màn cảm ứng đã có vuốt quán tính gốc, không bật, và không tải code Lenis.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    // Tải Lenis riêng, sau khi trang đã chạy: không nằm trong JS tải lúc vào trang.
    let daGo = false;
    let l: Lenis | null = null;
    void import("lenis").then(({ default: TaoLenis }) => {
      if (daGo) return;
      l = new TaoLenis({
        autoRaf: true,
        lerp: 0.12,
        // Chạy cả trên máy báo "giảm chuyển động" (xem CO_CHUYEN_DONG trong lib/chuyen-dong). Mặc định của Lenis là tắt ở máy đó.
        respectReducedMotion: false,
        // Khung cuộn con (khung chat demo) cuộn riêng được; hộp thoại thì để trình duyệt tự cuộn.
        allowNestedScroll: true,
        prevent: (nut) => nut instanceof HTMLDialogElement,
        // Bấm link sang trang khác khi còn đang trượt: dừng lại, không kéo trang mới theo.
        stopInertiaOnNavigate: true,
      });
      lenis = l;
    });
    return () => {
      daGo = true;
      l?.destroy();
      lenis = null;
    };
  }, []);

  // Bấm link tới một khối trong trang hiện tại: chặn nhảy cụt, cuộn mượt.
  // Riêng link tới form liên hệ ("#lien-he"): form ở xa (hơn 1 màn) hoặc ở trang khác thì mở popup liên hệ.
  useEffect(() => {
    const bam = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      // data-tu-cuon: nơi đặt link tự tính chỗ dừng và tự cuộn (mục lục trang chính sách).
      if (!(a instanceof HTMLAnchorElement) || a.target === "_blank" || a.hasAttribute("data-tu-cuon")) return;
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
    // Sắp bấm link tới form liên hệ (rê chuột, focus): tải trước code popup liên hệ, phòng khi phải mở popup.
    const sapBam = (e: Event) => {
      if (e.target instanceof Element && e.target.closest(`a[href$="#${ID_FORM_LIEN_HE}"]`)) void taiHopLienHe();
    };
    document.addEventListener("click", bam, true);
    document.addEventListener("pointerover", sapBam, { passive: true });
    document.addEventListener("focusin", sapBam);
    return () => {
      document.removeEventListener("click", bam, true);
      document.removeEventListener("pointerover", sapBam);
      document.removeEventListener("focusin", sapBam);
    };
  }, []);

  return null;
}
