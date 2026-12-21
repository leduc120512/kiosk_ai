"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useVuotNgang } from "@/hooks/useVuotNgang";
import { cn } from "@/lib/cn";
import { layChuCauChuyen, type ChangCauChuyen } from "./cau-chuyen";

const so = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Lớp hiện/ẩn khi đổi tab: mờ dần + trượt ngang nhẹ (chặng trước nằm bên trái, chặng sau bên phải, khớp hướng vuốt),
 * visibility đi theo để phần ẩn không đọc được, không Tab vào được.
 */
const HIEN = "visible opacity-100 translate-x-0";
const AN = "invisible opacity-0";

/**
 * Thẻ tab "Câu chuyện": trái là thẻ xanh có 3 tab, tiêu đề, đoạn văn, chân thẻ (thương hiệu, vạch tiến độ, 01/03);
 * phải là ảnh đổi theo tab. Cả ba chặng render sẵn (chồng một ô, thẻ không đổi cao khi đổi tab, máy tìm kiếm đọc đủ).
 *
 * Tự chuyển tab: vạch của tab đang mở chạy 7 giây (CSS animation), chạy hết thì sang tab kế.
 * Tạm dừng khi rê chuột hoặc Tab bàn phím vào thẻ, khi khối ra khỏi màn, khi tab trình duyệt bị ẩn.
 * Vuốt ngang (điện thoại) hoặc giữ chuột kéo (web) trên thẻ hay ảnh cũng đổi tab, hết chặng cuối thì về chặng đầu.
 * Khách bấm chọn tab hoặc vuốt thì thôi tự chuyển. Máy bật giảm chuyển động: không tự chuyển (animate-none nên không có animationend).
 */
export function TabCauChuyen({ ds }: { ds: ChangCauChuyen[] }) {
  const CHU_CAU_CHUYEN = layChuCauChuyen();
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

  const chon = (i: number, focus = false) => {
    datHien(i);
    datTuDong(false);
    if (focus) nutTab.current[i]?.focus();
  };

  const { dangKeo, xuLy } = useVuotNgang((huong) => chon((hien + huong + ds.length) % ds.length));
  const chay = tuDong && dangXem && !tamDung && !tabAn && !dangKeo;
  // Đang kéo thì bám sát tay, thả ra mới trượt êm về chỗ.
  const lopTheoTay = cn("ease-muot", dangKeo ? "transition-none" : "transition-[translate] duration-500 motion-reduce:transition-none");

  const phim = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = ds.length;
    const den = { ArrowRight: (hien + 1) % n, ArrowLeft: (hien - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (den === undefined) return;
    e.preventDefault();
    chon(den, true);
  };

  return (
    <div
      ref={vo}
      data-aos="fade-up"
      {...xuLy}
      className={cn(
        "grid touch-pan-y touch-pinch-zoom gap-3 select-none sm:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] sm:gap-5",
        dangKeo ? "cursor-grabbing" : "cursor-grab",
      )}
    >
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

        <div className={cn("grid translate-x-[calc(var(--keo,0px)*0.5)]", lopTheoTay)}>
          {ds.map((c, i) => (
            <div
              key={c.nhan}
              role="tabpanel"
              id={`${goc}-panel-${i}`}
              aria-labelledby={`${goc}-tab-${i}`}
              tabIndex={i === hien ? 0 : -1}
              className={cn(
                "grid content-start gap-4 rounded-xl transition-[opacity,translate,visibility] duration-500 ease-muot [grid-area:1/1] motion-reduce:transition-none sm:gap-5",
                i === hien ? cn(HIEN, "delay-100") : cn(AN, i < hien ? "-translate-x-8" : "translate-x-8"),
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
        {/* Rộng hơn khung một chút mỗi bên để dịch theo tay không hở mép. */}
        <div className={cn("absolute inset-y-0 -inset-x-6 translate-x-[calc(var(--keo,0px)*0.15)]", lopTheoTay)}>
          {ds.map((c, i) => (
            <Image
              key={c.anh}
              src={c.anh}
              alt={c.altAnh}
              fill
              draggable={false}
              sizes="(min-width: 40rem) 40vw, 100vw"
              aria-hidden={i !== hien}
              className={cn(
                "object-cover transition-[opacity,scale,visibility] duration-700 ease-muot motion-reduce:transition-none",
                i === hien ? "visible scale-100 opacity-100" : "invisible scale-105 opacity-0",
              )}
            />
          ))}
        </div>
        <figcaption className="absolute bottom-3.5 left-3.5 rounded-full bg-white/90 px-2.5 py-0.75 text-xs text-txt">{CHU_CAU_CHUYEN.anhMinhHoa}</figcaption>
      </figure>
    </div>
  );
}
