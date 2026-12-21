"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { cuonToiViTri } from "@/components/motion/CuonMuot";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { idMuc } from "./id-muc";

/**
 * Khung hai cột của trang chính sách, kèm mục lục theo mục đang đọc.
 * - Web: cột trái "Tóm tắt nội dung" đứng yên khi cuộn, ô nền xanh trượt theo mục đang đọc; mục lục dài hơn màn thì tự cuộn theo.
 * - Mobile: thanh dính dưới header ghi mục đang đọc, số mục và vạch tiến độ; bấm thì đổ ra danh sách mục.
 * `children` là bài viết, render ở server; mỗi mục có id theo `idMuc`.
 */
export function KhungMucLuc({ ds, children }: { ds: string[]; children: ReactNode }) {
  const [dang, setDang] = useState(0);
  const [mo, setMo] = useState(false);
  const thanh = useRef<HTMLElement>(null);
  const vach = useRef<HTMLSpanElement>(null);
  const bai = useRef<HTMLDivElement>(null);
  const cot = useRef<HTMLElement>(null);
  const dsCot = useRef<HTMLOListElement>(null);
  const nen = useRef<HTMLSpanElement>(null);
  const soMuc = ds.length;
  const NHAN = chu("Tóm tắt nội dung");

  /** Phần trên màn bị che (px): header nếu đang hiện, thanh mục lục ở mobile, cộng một khoảng hở. */
  const phanChe = useCallback((coHeader: boolean) => {
    const goc = getComputedStyle(document.documentElement);
    const rem = parseFloat(goc.fontSize);
    const caoThanh = thanh.current?.offsetHeight ?? 0;
    return (coHeader ? parseFloat(goc.scrollPaddingTop) || 0 : 0) + caoThanh + (caoThanh ? rem : rem * 2);
  }, []);

  // Mục đang đọc, và vạch tiến độ ở mobile (ghi thẳng vào style, cuộn không vẽ lại component).
  useEffect(() => {
    let khung = 0;
    const tinh = () => {
      khung = 0;
      const nguong = phanChe(!document.documentElement.hasAttribute("data-header-an")) + 40;
      let i = 0;
      for (let k = 1; k < soMuc; k++) {
        const muc = document.getElementById(idMuc(k));
        if (muc && muc.getBoundingClientRect().top <= nguong) i = k;
      }
      setDang(i);
      const b = bai.current?.getBoundingClientRect();
      if (b && vach.current) {
        const tiLe = (nguong - b.top) / Math.max(1, b.height - window.innerHeight + nguong);
        vach.current.style.scale = `${Math.min(1, Math.max(0, tiLe))} 1`;
      }
    };
    const khiCuon = () => {
      if (!khung) khung = requestAnimationFrame(tinh);
    };
    khiCuon();
    window.addEventListener("scroll", khiCuon, { passive: true });
    window.addEventListener("resize", khiCuon);
    // Header ẩn, hiện sau lần cuộn cuối thì phần che đổi theo: tính lại.
    const mat = new MutationObserver(khiCuon);
    mat.observe(document.documentElement, { attributeFilter: ["data-header-an"] });
    return () => {
      mat.disconnect();
      window.removeEventListener("scroll", khiCuon);
      window.removeEventListener("resize", khiCuon);
      cancelAnimationFrame(khung);
    };
  }, [soMuc, phanChe]);

  // Ô nền xanh ở cột trái nằm đúng sau mục đang đọc.
  useEffect(() => {
    const c = cot.current;
    const o = nen.current;
    const muc = dsCot.current?.children[dang];
    if (!c || !o || !(muc instanceof HTMLElement)) return;
    const dat = () => {
      o.style.translate = `0 ${muc.offsetTop}px`;
      o.style.height = `${muc.offsetHeight}px`;
    };
    dat();
    const hopCot = c.getBoundingClientRect();
    const hopMuc = muc.getBoundingClientRect();
    if (hopMuc.bottom > hopCot.bottom - 24) c.scrollTop += hopMuc.bottom - hopCot.bottom + 24;
    else if (hopMuc.top < hopCot.top + 24) c.scrollTop -= hopCot.top - hopMuc.top + 24;
    // Font tải xong, đổi bề rộng màn: chữ xuống dòng khác đi thì đo lại.
    const ro = new ResizeObserver(dat);
    ro.observe(muc);
    return () => ro.disconnect();
  }, [dang]);

  // Danh sách ở mobile: bấm ra ngoài hoặc Esc thì đóng.
  useEffect(() => {
    if (!mo) return;
    const bam = (e: PointerEvent) => {
      if (e.target instanceof Node && !thanh.current?.contains(e.target)) setMo(false);
    };
    const phim = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMo(false);
    };
    document.addEventListener("pointerdown", bam);
    document.addEventListener("keydown", phim);
    return () => {
      document.removeEventListener("pointerdown", bam);
      document.removeEventListener("keydown", phim);
    };
  }, [mo]);

  /**
   * CuonMuot luôn chừa chỗ cho header khi cuộn tới một khối. Ở đây cuộn xuống thì header ẩn, cuộn lên thì header hiện,
   * nên link mục lục gắn `data-tu-cuon` để CuonMuot bỏ qua, rồi tự tính chỗ dừng cho tiêu đề mục nằm sát dưới phần che thật.
   */
  function toiMuc(e: MouseEvent<HTMLAnchorElement>, i: number) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const muc = document.getElementById(idMuc(i));
    if (!muc) return;
    e.preventDefault();
    setMo(false);
    const y = muc.getBoundingClientRect().top + window.scrollY;
    cuonToiViTri(Math.max(0, y - phanChe(y < window.scrollY)));
    history.replaceState(history.state, "", `#${idMuc(i)}`);
  }

  return (
    <div className="relative">
      <nav
        ref={thanh}
        aria-label={NHAN}
        className="sticky top-(--cao-header) z-20 mt-6 border-y border-line bg-white transition-[top] duration-300 header-an:top-0 sm:hidden print:hidden"
      >
        <button
          type="button"
          aria-expanded={mo}
          aria-controls="muc-luc-mobile"
          onClick={() => setMo(!mo)}
          className="khung flex min-h-14 w-full items-center gap-3 text-left"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 flex-none fill-none stroke-brand stroke-[1.8] [stroke-linecap:round]">
            <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
          </svg>
          <span className="min-w-0 flex-1">
            <span className="block text-xs leading-tight text-mute">{NHAN}</span>
            <span className="block truncate text-[0.9375rem] leading-snug font-medium text-ink">
              {dang + 1}. {ds[dang]}
            </span>
          </span>
          <span className="flex-none text-sm text-mute tabular-nums">
            {dang + 1}/{soMuc}
          </span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn(
              "size-5 flex-none fill-none stroke-mute stroke-[1.8] transition-transform [stroke-linecap:round] [stroke-linejoin:round]",
              mo && "rotate-180",
            )}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <span ref={vach} aria-hidden="true" className="absolute -bottom-px left-0 h-0.5 w-full origin-left scale-x-0 bg-brand" />
        <ol
          id="muc-luc-mobile"
          hidden={!mo}
          className="absolute inset-x-0 top-full max-h-[calc(100svh-9rem)] overflow-y-auto overscroll-contain border-b border-line bg-white px-4 pb-2 shadow-xl shadow-ink/10"
        >
          {ds.map((ten, i) => (
            <li key={ten} className="border-t border-line first:border-0">
              <a
                href={`#${idMuc(i)}`}
                data-tu-cuon
                aria-current={i === dang}
                onClick={(e) => toiMuc(e, i)}
                className="flex min-h-12 items-center gap-2 text-[0.9375rem] leading-snug text-txt aria-current:font-semibold aria-current:text-brand"
              >
                <span className="w-6 flex-none tabular-nums">{i + 1}.</span>
                {ten}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="khung grid grid-cols-1 items-start pt-7 pb-12 sm:grid-cols-[clamp(13rem,25vw,23rem)_minmax(0,1fr)] sm:gap-[clamp(1.5rem,4vw,4.5rem)] sm:pt-14 sm:pb-24 print:block print:py-0">
        <aside
          ref={cot}
          className="sticky top-25 hidden max-h-[calc(100svh-7.5rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white p-6.5 shadow-[0_0.5rem_2.5rem_color-mix(in_srgb,var(--color-ink)_9%,transparent)] ring-1 ring-line/60 transition-[top] duration-300 [scrollbar-color:var(--color-line)_transparent] [scrollbar-width:thin] header-an:top-7 sm:block print:hidden"
        >
          <h2 className="px-3 text-lg">{NHAN}</h2>
          <nav aria-label={NHAN} className="relative isolate mt-3">
            <span
              ref={nen}
              aria-hidden="true"
              className="absolute inset-x-0 top-0 -z-1 rounded-lg border-l-[0.1875rem] border-brand bg-brand-nhat transition-[translate,height] duration-350 ease-muot"
            />
            <ol ref={dsCot} className="grid">
              {ds.map((ten, i) => (
                <li key={ten}>
                  <a
                    href={`#${idMuc(i)}`}
                    data-tu-cuon
                    aria-current={i === dang}
                    onClick={(e) => toiMuc(e, i)}
                    className="flex gap-1.5 rounded-lg px-3 py-2.25 leading-snug text-txt transition-colors hover:text-ink aria-current:font-semibold aria-current:text-brand"
                  >
                    <span className="min-w-5.5 flex-none tabular-nums">{i + 1}.</span>
                    <span>{ten}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <div ref={bai} className="min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}
