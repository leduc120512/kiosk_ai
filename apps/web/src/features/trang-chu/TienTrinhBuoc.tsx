"use client";

import { useRef } from "react";
import type { BuocTrienKhai } from "@kiosk-web/shared/types";
import { CO_CHUYEN_DONG, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { rem } from "@/lib/don-vi";

/**
 * Các bước triển khai nối bằng một đường "đổ màu": khi khối hiện ra, đường chạy MỘT LẦN từ bước đầu tới bước cuối
 * (dừng nhẹ ở mỗi bước), tới bước nào bước đó sáng lên. Không theo thanh cuộn nên không chạy qua chạy lại.
 * Chạy xong: đường đứng yên, có vệt sáng lướt dọc theo (chỉ web).
 * Web: các bước nằm ngang, đường ngang qua tâm vòng số. Mobile: các bước xếp dọc, đường dọc bên trái.
 * Vị trí đường đo từ tâm vòng số đầu và cuối, nên đổi bố cục bằng CSS không phải sửa JS.
 */
/** Nét biểu tượng theo thứ tự bước: khảo sát (kính lúp + tài liệu), huấn luyện (chip AI), vận hành (biểu đồ đi lên). */
const NET_BUOC = [
  '<path d="M5 3h8l4 4v5"/><path d="M13 3v4h4M8 9h4M8 13h2"/><circle cx="15.5" cy="16.5" r="3.5"/><path d="M18 19l3 3M5 3v18h6"/>',
  '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  '<path d="M3 20h18M6 16v-4M11 16V8M16 16v-6"/><path d="M4 9l6-5 4 3 6-4"/><path d="M17 3h3v3"/>',
];

export function TienTrinhBuoc({ ds }: { ds: BuocTrienKhai[] }) {
  const khung = useRef<HTMLOListElement>(null);
  const ray = useRef<HTMLDivElement>(null);
  const day = useRef<HTMLDivElement>(null);
  const dau = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const goc = khung.current;
      const r = ray.current;
      const d = day.current;
      const h = dau.current;
      if (!goc || !r || !d || !h) return;
      const vong = gsap.utils.toArray<HTMLElement>("[data-vong]", goc);
      const buoc = gsap.utils.toArray<HTMLElement>("[data-buoc]", goc);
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
        gsap.set([r, d], vt);
        for (const el of [r, d, h]) el.dataset.huong = ngang ? "ngang" : "doc";
        return { ngang, vt };
      };

      const sang = (tienDo: number) => {
        const n = buoc.length - 1 || 1;
        buoc.forEach((el, i) => {
          // Bước đầu sáng khi đường bắt đầu chạy, các bước sau sáng khi đường chạm tới.
          el.dataset.dat = String(i === 0 ? tienDo > 0.001 : tienDo >= i / n - 0.02);
        });
      };

      let duong = doDuong();
      gsap.set(d, { scaleX: 0, scaleY: 0 });
      const mm = gsap.matchMedia();

      mm.add(CO_CHUYEN_DONG, () => {
        const td = { p: 0 };
        const capNhat = () => {
          const { ngang, vt } = duong;
          const p = td.p;
          gsap.set(d, ngang ? { scaleX: p, scaleY: 1 } : { scaleY: p, scaleX: 1 });
          // Chấm sáng ở đầu đường đang chạy.
          const x = ngang ? vt.left + vt.width * p : vt.left + vt.width / 2;
          const y = ngang ? vt.top + vt.height / 2 : vt.top + vt.height * p;
          gsap.set(h, { left: x, top: y, autoAlpha: p > 0.001 && p < 0.999 ? 1 : 0 });
          sang(p);
        };

        // Chạy từng đoạn: tới mỗi bước dừng một nhịp cho bước đó sáng lên.
        const n = Math.max(1, buoc.length - 1);
        const tl = gsap.timeline({
          paused: true,
          onStart: () => sang(0.01),
          onComplete: () => {
            d.dataset.xong = "true";
          },
        });
        for (let k = 1; k <= n; k++) {
          tl.to(td, { p: k / n, duration: 0.9, ease: "power2.inOut", onUpdate: capNhat }, k === 1 ? 0.25 : "+=0.25");
        }

        const st = ScrollTrigger.create({
          trigger: goc,
          start: "top 70%",
          once: true,
          onEnter: () => tl.play(),
          // Đổi khổ màn: đo lại đường, giữ nguyên tiến độ đang có.
          onRefresh: () => {
            duong = doDuong();
            capNhat();
          },
        });
        capNhat();
        return () => {
          st.kill();
          tl.kill();
        };
      });
    },
    { scope: khung, dependencies: [ds.length] },
  );

  return (
    <ol ref={khung} className="relative grid gap-9 md:grid-cols-3 md:gap-6">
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
            className="group relative grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-x-4 md:grid-cols-1 md:justify-items-center md:gap-y-7"
          >
            {/* Vòng biểu tượng, góc có huy hiệu số bước. */}
            <span
              data-vong
              className="relative z-2 grid size-16 place-items-center rounded-full border border-line bg-white text-mute shadow-md transition duration-500 group-data-[dat=true]:scale-105 group-data-[dat=true]:border-brand group-data-[dat=true]:bg-brand group-data-[dat=true]:text-white group-data-[dat=true]:shadow-lg group-data-[dat=true]:shadow-brand/30 group-data-[dat=true]:ring-6 group-data-[dat=true]:ring-brand/10 md:size-18"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-6.5 fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round] md:size-7.5"
                dangerouslySetInnerHTML={{ __html: NET_BUOC[i % NET_BUOC.length] ?? "" }}
              />
              <b className="absolute -top-1 -right-1 grid size-6.5 place-items-center rounded-full border-2 border-soft bg-ink text-[0.6875rem] text-white transition-colors duration-500 group-data-[dat=true]:bg-highlight-dam group-data-[dat=true]:text-ink">
                {so}
              </b>
            </span>

            {/* Thẻ nội dung: luôn hiện, cao bằng nhau. Đường chạy tới thì viền xanh, thanh màu mép trên chạy ra, thẻ nhấc lên. */}
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-sm transition duration-500 group-data-[dat=true]:-translate-y-1 group-data-[dat=true]:border-brand-vien group-data-[dat=true]:shadow-xl group-data-[dat=true]:shadow-brand/10 md:p-7">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-brand to-brand-vien transition-transform duration-700 ease-out group-data-[dat=true]:scale-x-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-1 right-4 text-[4rem] leading-none font-bold tracking-tighter text-ink/[0.04] transition-colors duration-500 group-data-[dat=true]:text-brand/10 md:text-[5rem]"
              >
                {so}
              </span>
              <div className="relative grid gap-2">
                <span className="text-xs font-semibold tracking-[0.14em] text-mute uppercase transition-colors duration-500 group-data-[dat=true]:text-brand">
                  Bước {so}
                </span>
                <h3 className="text-lg md:text-xl">{b.tieuDe}</h3>
                <p className="max-w-[34ch] text-[0.9375rem] leading-relaxed text-txt">{b.moTa}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
