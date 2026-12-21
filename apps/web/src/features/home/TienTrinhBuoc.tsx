"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { BuocTrienKhai } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";
import { nenGiamChuyenDong } from "@/lib/chuyen-dong";
import { rem } from "@/lib/don-vi";
import { NetBuoc } from "./NetBuoc";

/** Nhịp chạy đường (giây): dừng ở mỗi bước, rồi chạy tới bước kế. */
const CHO = 0.25;
const DOAN = 0.9;
/** Nhanh dần rồi chậm dần (như power2.inOut của GSAP trước đây). */
const emVaoRa = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Các bước triển khai nối bằng một đường "đổ màu": khi khối hiện ra, đường chạy MỘT LẦN từ bước đầu tới bước cuối
 * (dừng nhẹ ở mỗi bước), tới bước nào bước đó sáng lên. Không theo thanh cuộn nên không chạy qua chạy lại.
 * Chạy xong: đường đứng yên, có vệt sáng lướt dọc theo (chỉ web).
 * Chỉ dùng ở giao diện web: các bước nằm ngang, đường ngang qua tâm vòng số. Mobile dùng CacBuocGhim.
 * Vị trí đường đo từ tâm vòng số đầu và cuối, nên đổi bố cục bằng CSS không phải sửa JS.
 * Tự chạy bằng requestAnimationFrame, không dùng GSAP (đỡ khoảng 44 KB JS nén cho cả trang).
 */
export function TienTrinhBuoc({ ds }: { ds: BuocTrienKhai[] }) {
  const khung = useRef<HTMLOListElement>(null);
  const ray = useRef<HTMLDivElement>(null);
  const day = useRef<HTMLDivElement>(null);
  const dau = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const goc = khung.current;
    const r = ray.current;
    const d = day.current;
    const h = dau.current;
    if (!goc || !r || !d || !h) return;
    const vong = goc.querySelectorAll<HTMLElement>("[data-vong]");
    const buoc = [...goc.querySelectorAll<HTMLElement>("[data-buoc]")];
    const dauTien = vong[0];
    const cuoiCung = vong[vong.length - 1];
    if (!dauTien || !cuoiCung) return;

    type ViTri = { left: number; top: number; width: number; height: number };
    /** Đặt ray nối tâm vòng đầu và vòng cuối; trả về hướng và vị trí. */
    const doDuong = (): { ngang: boolean; vt: ViTri } => {
      const g = goc.getBoundingClientRect();
      const a = dauTien.getBoundingClientRect();
      const b = cuoiCung.getBoundingClientRect();
      const ax = a.left + a.width / 2 - g.left;
      const ay = a.top + a.height / 2 - g.top;
      const bx = b.left + b.width / 2 - g.left;
      const by = b.top + b.height / 2 - g.top;
      const ngang = Math.abs(by - ay) < rem(0.25);
      const day = rem(0.1875); // độ dày ray 0.1875rem
      const vt: ViTri = ngang
        ? { left: ax, top: ay - day / 2, width: bx - ax, height: day }
        : { left: ax - day / 2, top: ay, width: day, height: by - ay };
      for (const el of [r, d]) {
        el.style.left = `${vt.left}px`;
        el.style.top = `${vt.top}px`;
        el.style.width = `${vt.width}px`;
        el.style.height = `${vt.height}px`;
      }
      for (const el of [r, d, h]) el.dataset.huong = ngang ? "ngang" : "doc";
      return { ngang, vt };
    };

    const n = Math.max(1, buoc.length - 1);
    /** Đường đã bắt đầu chạy: bước đầu sáng ngay, các bước sau sáng khi đường chạm tới. */
    let daChay = false;
    /** Tiến độ đường, 0 tới 1. */
    let p = 0;
    let duong = doDuong();

    const capNhat = () => {
      const { ngang, vt } = duong;
      d.style.transform = ngang ? `scale(${p}, 1)` : `scale(1, ${p})`;
      // Chấm sáng ở đầu đường đang chạy.
      const x = ngang ? vt.left + vt.width * p : vt.left + vt.width / 2;
      const y = ngang ? vt.top + vt.height / 2 : vt.top + vt.height * p;
      const hienDau = p > 0.001 && p < 0.999;
      h.style.left = `${x}px`;
      h.style.top = `${y}px`;
      h.style.opacity = hienDau ? "1" : "0";
      h.style.visibility = hienDau ? "visible" : "hidden";
      buoc.forEach((el, i) => {
        el.dataset.dat = String(i === 0 ? daChay : p >= i / n - 0.02);
      });
    };
    capNhat();

    // Đổi khổ màn: đo lại đường, giữ nguyên tiến độ đang có.
    const ro = new ResizeObserver(() => {
      duong = doDuong();
      capNhat();
    });
    ro.observe(goc);

    // Chạy từng đoạn: tới mỗi bước dừng một nhịp cho bước đó sáng lên (dừng CHO giây rồi chạy DOAN giây, lặp n lần).
    let khungHinh = 0;
    const chay = () => {
      daChay = true;
      let batDau = 0;
      const ve = (t: number) => {
        batDau ||= t;
        const giay = (t - batDau) / 1000;
        const k = Math.min(n, Math.floor(giay / (CHO + DOAN)));
        const trongDoan = Math.min(1, Math.max(0, (giay - k * (CHO + DOAN) - CHO) / DOAN));
        p = k >= n ? 1 : (k + emVaoRa(trongDoan)) / n;
        capNhat();
        if (k < n) khungHinh = requestAnimationFrame(ve);
        else d.dataset.xong = "true";
      };
      khungHinh = requestAnimationFrame(ve);
    };

    // Chạy MỘT lần khi mép trên khối lên tới 70% chiều cao màn.
    const io = new IntersectionObserver(
      ([muc]) => {
        if (!muc?.isIntersecting) return;
        io.disconnect();
        chay();
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    if (nenGiamChuyenDong()) {
      daChay = true;
      p = 1;
      capNhat();
      d.dataset.xong = "true";
    } else {
      io.observe(goc);
    }

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(khungHinh);
    };
  }, [ds.length]);

  return (
    <ol ref={khung} className="relative grid gap-9 sm:grid-cols-3 sm:gap-6">
      {/* Ray xám, dây xanh đổ màu, chấm sáng ở đầu dây. Vị trí đặt bằng JS. */}
      <div ref={ray} aria-hidden="true" className="absolute rounded-full bg-line" />
      <div
        ref={day}
        aria-hidden="true"
        className="group/day absolute origin-top-left overflow-hidden rounded-full bg-linear-to-r from-brand-vien via-brand to-brand shadow-[0_0_0.75rem] shadow-brand/40 data-[huong=doc]:bg-linear-to-b"
      >
        {/* Vệt sáng lướt dọc đường sau khi chạy xong (chỉ đường ngang). */}
        <span className="absolute inset-y-0 left-0 hidden w-1/4 animate-lot-sang bg-linear-to-r from-transparent via-white/80 to-transparent group-data-[huong=ngang]/day:group-data-[xong=true]/day:block" />
      </div>
      <div
        ref={dau}
        aria-hidden="true"
        className="invisible absolute z-1 size-4.5 -translate-1/2 rounded-full border-[0.1875rem] border-brand bg-white opacity-0 shadow-[0_0_0_0.375rem] shadow-brand/20"
      >
        <span className="absolute -inset-1 animate-ping rounded-full bg-brand/30" />
      </div>

      {ds.map((b, i) => {
        const so = String(i + 1).padStart(2, "0");
        return (
          <li
            key={b.id}
            data-buoc
            data-dat="false"
            className="group relative grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-x-4 sm:grid-cols-1 sm:justify-items-center sm:gap-y-7"
          >
            {/* Vòng biểu tượng, góc có huy hiệu số bước. */}
            <span
              data-vong
              className="relative z-2 grid size-16 place-items-center rounded-full border border-line bg-white text-mute shadow-md transition duration-500 group-data-[dat=true]:scale-105 group-data-[dat=true]:border-brand group-data-[dat=true]:bg-brand group-data-[dat=true]:text-white group-data-[dat=true]:shadow-lg group-data-[dat=true]:shadow-brand/30 group-data-[dat=true]:ring-[0.375rem] group-data-[dat=true]:ring-brand/10 sm:size-18"
            >
              <NetBuoc thuTu={i} className="size-7.5" />
              <b className="absolute -top-1 -right-1 grid size-6.5 place-items-center rounded-full border-2 border-soft bg-ink text-[0.6875rem] text-white transition-colors duration-500 group-data-[dat=true]:bg-highlight-dam group-data-[dat=true]:text-ink">
                {so}
              </b>
            </span>

            {/* Thẻ nội dung: luôn hiện, cao bằng nhau. Đường chạy tới thì viền xanh, thanh màu mép trên chạy ra, thẻ nhấc lên. */}
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-sm transition duration-500 group-data-[dat=true]:-translate-y-1 group-data-[dat=true]:border-brand-vien group-data-[dat=true]:shadow-xl group-data-[dat=true]:shadow-brand/10 sm:p-7">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 z-1 h-1 origin-left scale-x-0 bg-linear-to-r from-brand to-brand-vien transition-transform duration-700 ease-out group-data-[dat=true]:scale-x-100"
              />
              <div className="relative -mx-5 -mt-5 mb-5 h-40 overflow-hidden bg-line sm:-mx-7 sm:-mt-7 sm:mb-6 sm:h-44">
                <Image src={b.anh} alt={b.moTaAnh} fill sizes="28vw" className="object-cover transition-transform duration-700 group-hover:scale-103" />
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-38 right-4 text-[4rem] leading-none font-bold tracking-tighter text-ink/[0.04] transition-colors duration-500 group-data-[dat=true]:text-brand/10 sm:top-42 sm:text-[5rem]"
              >
                {so}
              </span>
              <div className="relative grid gap-2">
                <span className="text-xs font-semibold tracking-[0.14em] text-mute uppercase transition-colors duration-500 group-data-[dat=true]:text-brand">
                  {chu("Bước {so}", { so })}
                </span>
                <h3 className="text-lg">{b.tieuDe}</h3>
                <p className="max-w-[34ch] text-[0.9375rem] leading-relaxed text-txt">{b.moTa}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
