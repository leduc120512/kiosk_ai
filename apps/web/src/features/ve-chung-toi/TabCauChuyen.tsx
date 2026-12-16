"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { CHU_CAU_CHUYEN, type ChangCauChuyen } from "./cau-chuyen";

const so = (i: number) => String(i + 1).padStart(2, "0");

/** Lớp hiện/ẩn khi đổi tab: mờ dần + trượt nhẹ, visibility đi theo để phần ẩn không đọc được, không Tab vào được. */
const HIEN = "visible opacity-100 translate-y-0";
const AN = "invisible opacity-0 translate-y-3";

/**
 * Thẻ tab "Câu chuyện": trái là thẻ xanh có 3 tab, tiêu đề, đoạn văn, chân thẻ (thương hiệu, vạch tiến độ, 01/03);
 * phải là ảnh đổi theo tab. Cả ba chặng render sẵn (chồng một ô, thẻ không đổi cao khi đổi tab, máy tìm kiếm đọc đủ).
 *
 * Tự chuyển tab: vạch của tab đang mở chạy 7 giây (CSS animation), chạy hết thì sang tab kế.
 * Tạm dừng khi rê chuột hoặc Tab bàn phím vào thẻ, khi khối ra khỏi màn, khi tab trình duyệt bị ẩn.
 * Khách bấm chọn tab thì thôi tự chuyển. Máy bật giảm chuyển động: không tự chuyển (animate-none nên không có animationend).
 */
export function TabCauChuyen({ ds }: { ds: ChangCauChuyen[] }) {
  const goc = useId();
  const [hien, datHien] = useState(0);
  const [tuDong, datTuDong] = useState(true);
  const [dangXem, datDangXem] = useState(false);
  const [tamDung, datTamDung] = useState(false);
  const [tabAn, datTabAn] = useState(false);
  const vo = useRef<HTMLDivElement>(null);
  const nutTab = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const el = vo.current;
    if (!el) return;
    const io = new IntersectionObserver(([muc]) => datDangXem(Boolean(muc?.isIntersecting)), { threshold: 0.35 });
    io.observe(el);
    const doiTab = () => datTabAn(document.hidden);
    document.addEventListener("visibilitychange", doiTab);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", doiTab);
    };
  }, []);

  const chay = tuDong && dangXem && !tamDung && !tabAn;

  const chon = (i: number, focus = false) => {
    datHien(i);
    datTuDong(false);
    if (focus) nutTab.current[i]?.focus();
  };

  const phim = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = ds.length;
    const den = { ArrowRight: (hien + 1) % n, ArrowLeft: (hien - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (den === undefined) return;
    e.preventDefault();
    chon(den, true);
  };

  return (
    <div ref={vo} data-aos="fade-up" className="grid gap-3 sm:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] sm:gap-5">
      <div
        onPointerEnter={(e) => e.pointerType === "mouse" && datTamDung(true)}
        onPointerLeave={() => datTamDung(false)}
        onFocus={() => datTamDung(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && datTamDung(false)}
        className="relative isolate grid content-between gap-7 overflow-hidden rounded-3xl bg-linear-to-br from-brand to-brand-dam p-5 text-white sm:min-h-108 sm:gap-10 sm:p-9"
      >
        {/* Hoạ tiết góc: ba vòng tròn đồng tâm mảnh, thuần CSS. */}
        <span aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-24 -z-10 grid size-80 place-items-center rounded-full border border-white/10 sm:size-112">
          <span className="grid size-3/4 place-items-center rounded-full border border-white/10">
            <span className="size-1/2 rounded-full bg-white/5" />
          </span>
        </span>

        <div role="tablist" aria-label={CHU_CAU_CHUYEN.nhanTab} onKeyDown={phim} className="grid grid-cols-3 border-b border-white/20 sm:flex sm:gap-8">
          {ds.map((c, i) => {
            const chonTab = i === hien;
            return (
              <button
                key={c.nhan}
                ref={(el) => {
                  nutTab.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${goc}-tab-${i}`}
                aria-controls={`${goc}-panel-${i}`}
                aria-selected={chonTab}
                tabIndex={chonTab ? 0 : -1}
                onClick={() => chon(i)}
                className={cn(
                  "relative -mb-px grid content-start gap-0.5 pb-3 text-left text-[0.8125rem] leading-snug font-medium transition-colors sm:flex sm:gap-1.5 sm:text-[0.9375rem]",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:rounded-full after:bg-white after:transition-transform after:duration-500 after:ease-muot",
                  chonTab ? "text-white after:scale-x-100" : "text-white/60 after:scale-x-0 hover:text-white",
                )}
              >
                <span className="text-xs text-white/60 tabular-nums sm:text-[0.9375rem] sm:text-inherit">{so(i)}.</span>
                <span>{c.nhan}</span>
              </button>
            );
          })}
        </div>

        <div className="grid">
          {ds.map((c, i) => (
            <div
              key={c.nhan}
              role="tabpanel"
              id={`${goc}-panel-${i}`}
              aria-labelledby={`${goc}-tab-${i}`}
              tabIndex={i === hien ? 0 : -1}
              className={cn(
                "grid content-start gap-4 rounded-xl transition-[opacity,translate,visibility] duration-500 ease-muot [grid-area:1/1] motion-reduce:transition-none sm:gap-5",
                i === hien ? cn(HIEN, "delay-100") : AN,
              )}
            >
              <h3 className="text-2xl leading-tight text-white sm:text-[2rem]">{c.tieuDe}</h3>
              <p className="leading-relaxed text-pretty text-white/80 sm:text-[1.0625rem]">{c.moTa}</p>
              <ul className="flex flex-wrap gap-2">
                {c.diem.map((d) => (
                  <li key={d} className="rounded-full bg-white/10 px-3 py-1 text-[0.8125rem] text-white ring-1 ring-white/20 sm:text-sm">
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 font-tieu-de text-sm">
          <span className="font-semibold tracking-wide uppercase">{CHU_CAU_CHUYEN.thuongHieu}</span>
          <div aria-hidden="true" className="flex flex-1 gap-1.5">
            {ds.map((c, i) => (
              <span key={c.nhan} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/25">
                {i < hien || (i === hien && !tuDong) ? <span className="block h-full bg-white" /> : null}
                {i === hien && tuDong ? (
                  <span
                    key={hien}
                    onAnimationEnd={() => datHien((hien + 1) % ds.length)}
                    style={{ animationPlayState: chay ? "running" : "paused" }}
                    className="block h-full origin-left animate-tien-do bg-white motion-reduce:animate-none"
                  />
                ) : null}
              </span>
            ))}
          </div>
          <span className="tabular-nums">
            {so(hien)}
            <span className="text-white/55">/{so(ds.length - 1)}</span>
          </span>
        </div>
      </div>

      <figure className="relative h-56 overflow-hidden rounded-3xl bg-line sm:h-auto">
        {ds.map((c, i) => (
          <Image
            key={c.anh}
            src={c.anh}
            alt={c.altAnh}
            fill
            sizes="(min-width: 40rem) 40vw, 100vw"
            aria-hidden={i !== hien}
            className={cn(
              "object-cover transition-[opacity,scale,visibility] duration-700 ease-muot motion-reduce:transition-none",
              i === hien ? "visible scale-100 opacity-100" : "invisible scale-105 opacity-0",
            )}
          />
        ))}
        <figcaption className="absolute bottom-3.5 left-3.5 rounded-full bg-white/90 px-2.5 py-0.75 text-xs text-txt">{CHU_CAU_CHUYEN.anhMinhHoa}</figcaption>
      </figure>
    </div>
  );
}
