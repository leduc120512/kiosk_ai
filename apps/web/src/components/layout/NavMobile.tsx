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
 */
export function NavMobile() {
  const duongDan = usePathname();
  const hang = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = hang.current;
    const dang = h?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!h || !dang) return;
    h.scrollTo({ left: dang.offsetLeft - (h.clientWidth - dang.offsetWidth) / 2 });
  }, [duongDan]);

  return (
    <nav aria-label="Menu chính" className="border-t border-line/60 lg:hidden">
      <div
        ref={hang}
        data-lenis-prevent
        className="khung flex h-10 items-stretch gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {MUC.map((m) => {
          const dangXem = m.duongDan === "/" ? duongDan === "/" : duongDan === m.duongDan || duongDan.startsWith(`${m.duongDan}/`);
          return (
            <Link
              key={m.duongDan}
              href={m.duongDan}
              prefetch={false}
              aria-current={dangXem ? "page" : undefined}
              className={cn(
                "relative flex flex-none items-center px-2.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors first:-ml-2.5",
                "after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand after:transition-transform",
                dangXem ? "text-ink after:scale-x-100" : "text-txt after:scale-x-0 active:text-ink",
              )}
            >
              {m.nhan}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
