"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { datMoCot, useMoCot } from "./cot-mo";

/**
 * Phần đi kèm thanh bên khi nó là ngăn kéo (dưới 1024px): màn mờ bấm để đóng, Esc để đóng, sang trang khác thì tự đóng,
 * phần nội dung phía sau không bấm, không tab tới được. Kéo màn rộng ra thì đóng để không kẹt màn mờ.
 */
export function NganCot() {
  const mo = useMoCot();
  const duong = usePathname();
  const sp = useSearchParams().toString();

  useEffect(() => datMoCot(false), [duong, sp]);
  useEffect(() => {
    if (!mo) return;
    const sau = document.getElementById("khung-noi-dung");
    const truoc = document.activeElement;
    sau?.setAttribute("inert", "");
    document.querySelector<HTMLElement>("[data-cot-quan-ly] nav a")?.focus({ preventScroll: true });
    const phim = (e: KeyboardEvent) => {
      // Ô tìm trong cột dùng Esc để xoá chữ trước.
      if (e.key === "Escape" && !e.defaultPrevented) datMoCot(false);
    };
    const rong = window.matchMedia("(min-width: 64rem)");
    const doiMan = () => rong.matches && datMoCot(false);
    window.addEventListener("keydown", phim);
    rong.addEventListener("change", doiMan);
    return () => {
      sau?.removeAttribute("inert");
      window.removeEventListener("keydown", phim);
      rong.removeEventListener("change", doiMan);
      if (truoc instanceof HTMLElement && truoc.isConnected) truoc.focus({ preventScroll: true });
    };
  }, [mo]);

  return mo ? <button type="button" tabIndex={-1} aria-label="Đóng thanh bên" onClick={() => datMoCot(false)} className="hien-dan fixed inset-0 z-40 cursor-default bg-man-phu lg:hidden" /> : null;
}
