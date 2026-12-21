"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { PhanTrang } from "@/components/ui/PhanTrang";
import { useVuotNgang } from "@/hooks/useVuotNgang";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { ghiLink } from "@/lib/ghi-link";

const SO_MOT_TRANG = 9;

export interface NhomKetQua {
  /** Giá trị `muc` trên link. */
  khoa: string;
  nhan: string;
  /** Từng thẻ kết quả, render ở server. */
  the: ReactNode[];
  lopLuoi: string;
}

/**
 * Kết quả tìm kiếm chia tab, mỗi tab kèm số lượng. Bấm tab, phím mũi tên, hoặc vuốt ngang (web: giữ chuột kéo) trên phần kết quả để đổi.
 * Mọi tab có sẵn trong HTML nên đổi không phải chờ. Tab và trang đang xem ghi lên link (`muc`, `trang`).
 */
export function TabKetQua({ tuKhoa, ds, dau }: { tuKhoa: string; ds: NhomKetQua[]; dau: number }) {
  const goc = useId();
  const [hien, datHien] = useState(dau);
  const [trang, datTrang] = useState(1);
  const nut = useRef<Array<HTMLButtonElement | null>>([]);
  const khung = useRef<HTMLDivElement>(null);

  // Mobile: hàng tab dài hơn màn, tab đang mở luôn nằm trong tầm nhìn. Chỉ cuộn hàng tab, không cuộn trang.
  useEffect(() => {
    const n = nut.current[hien];
    const hang = n?.parentElement;
    if (n && hang) hang.scrollTo({ left: n.offsetLeft - (hang.clientWidth - n.offsetWidth) / 2, behavior: "smooth" });
  }, [hien]);

  const doi = (i: number, t = 1) => {
    datHien(i);
    datTrang(t);
    ghiLink("/tim-kiem", { q: tuKhoa, muc: ds[i]?.khoa ?? "" }, t);
  };
  const { dangKeo, xuLy } = useVuotNgang((huong) => {
    const toi = hien + huong;
    if (ds[toi]) doi(toi);
  });

  const phim = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = ds.length;
    const den = { ArrowRight: (hien + 1) % n, ArrowLeft: (hien - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (den === undefined) return;
    e.preventDefault();
    doi(den);
    nut.current[den]?.focus();
  };

  return (
    <div ref={khung} className="scroll-mt-(--cao-header)">
      <div
        role="tablist"
        aria-label={chu("Nhóm kết quả")}
        onKeyDown={phim}
        className="relative -mx-4 flex overflow-x-auto border-b border-line px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
      >
        {ds.map((n, i) => (
          <button
            key={n.khoa}
            ref={(el) => {
              nut.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${goc}-tab-${i}`}
            aria-selected={i === hien}
            aria-controls={`${goc}-bang-${i}`}
            tabIndex={i === hien ? 0 : -1}
            onClick={() => doi(i)}
            className={cn(
              "relative flex-none rounded-t-2xl px-3.5 py-3 font-tieu-de text-[0.9375rem] font-medium whitespace-nowrap transition-colors focus-visible:-outline-offset-2 sm:px-6 sm:py-4 sm:text-lg",
              "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-brand after:transition-transform",
              i === hien ? "bg-brand-nhat text-brand after:scale-x-100" : n.the.length > 0 ? "text-txt hover:text-ink" : "text-mute hover:text-ink",
            )}
          >
            {n.nhan} <span className={cn("font-normal tabular-nums", i === hien ? "text-brand" : "text-mute")}>({n.the.length})</span>
          </button>
        ))}
      </div>

      <div
        {...xuLy}
        onDragStart={(e) => e.preventDefault()}
        className={cn("min-h-64 touch-pan-y touch-pinch-zoom overflow-x-clip pt-5 select-none sm:pt-10", dangKeo && "cursor-grabbing")}
      >
        {ds.map((n, i) => (
          <section
            key={n.khoa}
            role="tabpanel"
            id={`${goc}-bang-${i}`}
            aria-labelledby={`${goc}-tab-${i}`}
            hidden={i !== hien}
            className={cn("translate-x-[calc(var(--keo,0px)*0.35)]", !dangKeo && "transition-[translate] duration-300 motion-reduce:transition-none")}
          >
            <h2 className="sr-only">{n.nhan}</h2>
            {n.the.length > 0 ? (
              <ul className={n.lopLuoi}>
                {n.the.map((t, k) => (
                  <li key={k} hidden={k < (trang - 1) * SO_MOT_TRANG || k >= trang * SO_MOT_TRANG}>
                    {t}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-10 text-center text-txt">{chu("Không có kết quả nào ở mục này.")}</p>
            )}
            <PhanTrang
              nhan={chu("Phân trang {nhom}", { nhom: n.nhan.toLowerCase() })}
              trang={trang}
              tongSo={n.the.length}
              soMotTrang={SO_MOT_TRANG}
              donVi={chu("kết quả")}
              onDoi={(t) => {
                doi(i, t);
                khung.current?.scrollIntoView();
              }}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
