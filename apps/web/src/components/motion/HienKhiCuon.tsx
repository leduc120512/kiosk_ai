"use client";

import { useEffect } from "react";

/** Phần tử phải lên quá mép dưới màn chừng này mới hiện (như `offset: 60` của AOS trước đây). */
const LE_DUOI = "0px 0px -60px 0px";
const CHUA_HIEN = "[data-aos]:not([data-aos-hien])";

/**
 * Hiện khi cuộn tới, thay thư viện AOS (đỡ JS và 26 KB CSS chặn hiển thị ở mọi trang). Gắn một lần ở layout.
 *   <div data-aos="fade-up" data-aos-delay={100}>...</div>
 * Cuộn tới thì gắn thuộc tính `data-aos-hien` (chạy animation trong globals.css), chỉ một lần. Dùng thuộc tính
 * chứ không thêm class: React vẽ lại className của phần tử cũng không xoá mất.
 * Một IntersectionObserver cho cả trang; phần tử thêm sau (đổi trang, đổi tab) bắt bằng MutationObserver.
 * Phần tử nằm trong dải vuốt ngang (`.dai-vuot` đang cuộn ngang) thì xét theo cả dải: slide khuất bên phải
 * hiện cùng lúc với slide đầu, không đợi vuốt tới mới trồi lên.
 */
export function HienKhiCuon() {
  useEffect(() => {
    /** Đích đang quan sát -> các phần tử hiện theo đích đó. */
    const theoDich = new Map<Element, HTMLElement[]>();

    const hien = (el: HTMLElement) => {
      const tre = Number(el.dataset.aosDelay);
      if (tre > 0) el.style.animationDelay = `${tre}ms`;
      el.dataset.aosHien = "";
    };

    const io = new IntersectionObserver(
      (ds) => {
        for (const muc of ds) {
          if (!muc.isIntersecting) continue;
          io.unobserve(muc.target);
          theoDich.get(muc.target)?.forEach(hien);
          theoDich.delete(muc.target);
        }
      },
      { rootMargin: LE_DUOI },
    );

    const datDich = (el: HTMLElement) => {
      const dai = el.parentElement?.closest<HTMLElement>(".dai-vuot");
      const dich = dai && getComputedStyle(dai).overflowX !== "visible" ? dai : el;
      const ds = theoDich.get(dich);
      if (ds) {
        if (!ds.includes(el)) ds.push(el);
        return;
      }
      theoDich.set(dich, [el]);
      io.observe(dich);
    };

    const quet = (goc: ParentNode) => {
      if (goc instanceof HTMLElement && goc.matches(CHUA_HIEN)) datDich(goc);
      goc.querySelectorAll<HTMLElement>(CHUA_HIEN).forEach(datDich);
    };

    quet(document);
    const mo = new MutationObserver((thayDoi) => {
      let coGo = false;
      for (const td of thayDoi) {
        coGo ||= td.removedNodes.length > 0;
        for (const nut of td.addedNodes) if (nut instanceof HTMLElement) quet(nut);
      }
      // Phần tử đã gỡ khỏi trang (đổi trang): thôi quan sát.
      if (coGo) {
        for (const dich of theoDich.keys()) {
          if (dich.isConnected) continue;
          io.unobserve(dich);
          theoDich.delete(dich);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return null;
}
