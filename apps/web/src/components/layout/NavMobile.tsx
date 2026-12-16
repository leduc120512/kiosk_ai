"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { cn } from "@/lib/cn";

/** Menu ngang trên desktop không có mục này, ở mobile thêm cho dễ tới. */
const MUC = [...CAU_HINH_SITE.menuChinh, { nhan: "Bảng giá", duongDan: "/#goi" }];

/**
 * Hàng menu thứ hai của header, dưới 1024px (thay menu thả xuống): mọi mục hiện sẵn, chữ nhỏ, vuốt ngang khi không đủ chỗ.
 * Mục đang xem có gạch chân xanh và tự cuộn vào giữa hàng (chỉ cuộn ngang hàng menu, không đụng trang).
 * Gạch chân là MỘT vạch chung: đổi trang thì trượt sang mục mới (header nằm ở layout nên không bị dựng lại).
 * Mép phải mờ dần báo còn mục để vuốt; mục cuối chừa lề để cuộn hết vẫn ra khỏi vùng mờ.
 */
export function NavMobile() {
  const duongDan = usePathname();
  const hang = useRef<HTMLDivElement>(null);
  const vach = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const h = hang.current;
    const v = vach.current;
    const dang = h?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!h || !v) return;
    if (!dang) {
      v.style.opacity = "0";
      return;
    }
    // Vạch dài bằng chữ của mục: đo theo khung hàng (cộng phần đã cuộn) nên không phụ thuộc offsetParent.
    const chu = dang.querySelector<HTMLElement>("[data-chu]") ?? dang;
    const datVach = () => {
      const r = chu.getBoundingClientRect();
      v.style.translate = `${r.left - h.getBoundingClientRect().left + h.scrollLeft}px 0`;
      v.style.width = `${r.width}px`;
      v.style.opacity = "1";
    };
    datVach();
    const khung = requestAnimationFrame(() => h.setAttribute("data-san", ""));
    h.scrollTo({ left: dang.offsetLeft - (h.clientWidth - dang.offsetWidth) / 2, behavior: h.hasAttribute("data-san") ? "smooth" : "instant" });
    const ro = new ResizeObserver(datVach);
    ro.observe(chu);
    return () => {
      cancelAnimationFrame(khung);
      ro.disconnect();
    };
  }, [duongDan]);

  return (
    <nav aria-label="Menu chính" className="border-t border-line/60 lg:hidden">
      <div
        ref={hang}
        data-lenis-prevent
        className="group/menu khung relative flex h-10 items-stretch gap-1 overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,var(--color-ink)_calc(100%-2.5rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <span
          ref={vach}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-brand opacity-0 group-data-[san]/menu:transition-[translate,width,opacity] group-data-[san]/menu:duration-500 group-data-[san]/menu:ease-muot"
        />
        {MUC.map((m) => {
          const dangXem = m.duongDan === "/" ? duongDan === "/" : duongDan === m.duongDan || duongDan.startsWith(`${m.duongDan}/`);
          return (
            <Link
              key={m.duongDan}
              href={m.duongDan}
              prefetch={false}
              aria-current={dangXem ? "page" : undefined}
              className={cn(
                "relative flex flex-none items-center px-2.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-300 first-of-type:-ml-2.5 last-of-type:mr-8",
                dangXem ? "text-ink" : "text-txt active:text-ink",
              )}
            >
              <span data-chu>{m.nhan}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
