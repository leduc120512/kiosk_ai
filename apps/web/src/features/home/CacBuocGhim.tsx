"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { BuocTrienKhai } from "@kiosk-ai/shared/types";
import { cuonToiViTri } from "@/components/motion/CuonMuot";
import { NetBuoc } from "./NetBuoc";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

/** Thanh mũi tên: mảnh đầu bằng cạnh trái, mảnh cuối bằng cạnh phải, ở giữa lõm trái nhọn phải. */
const CAT_DAU = "[clip-path:polygon(0_0,calc(100%-1rem)_0,100%_50%,calc(100%-1rem)_100%,0_100%)]";
const CAT_GIUA = "[clip-path:polygon(0_0,calc(100%-1rem)_0,100%_50%,calc(100%-1rem)_100%,0_100%,1rem_50%)]";
const CAT_CUOI = "[clip-path:polygon(0_0,100%_0,100%_100%,0_100%,1rem_50%)]";

/**
 * 3 bước trên MOBILE: khối ghim dưới header, cuộn tiếp thì lần lượt sang bước 2, 3 rồi nhả ra; cuộn ngược thì đi lùi.
 * Phần ghim là CSS sticky trong KhoiCacBuoc (`data-ghim` bọc ngoài, `data-ghim-noi-dung` là phần đứng yên).
 * Ở đây chỉ đổi quãng đã cuộn ra tiến độ: đo trực tiếp lúc cuộn nên khối phía trên có cao thấp thay đổi cũng không lệch.
 */
export function CacBuocGhim({ ds }: { ds: BuocTrienKhai[] }) {
  const khung = useRef<HTMLDivElement>(null);
  const vach = useRef<HTMLElement>(null);
  const [dang, setDang] = useState(0);
  const so = ds.length;

  /** Quãng cuộn lúc ghim: đã đi bao nhiêu px, tổng bao nhiêu px. */
  const doQuang = () => {
    const khoi = khung.current?.closest<HTMLElement>("[data-ghim]");
    const noiDung = khung.current?.closest<HTMLElement>("[data-ghim-noi-dung]");
    if (!khoi || !noiDung) return null;
    const dinh = parseFloat(getComputedStyle(noiDung).top) || 0;
    return { daDi: dinh - khoi.getBoundingClientRect().top, tong: khoi.offsetHeight - noiDung.offsetHeight };
  };

  useEffect(() => {
    let khungHinh = 0;
    const tinh = () => {
      khungHinh = 0;
      const q = doQuang();
      if (!q || q.tong <= 0) return;
      const p = Math.min(1, Math.max(0, q.daDi / q.tong));
      if (vach.current) vach.current.style.scale = `${p} 1`;
      setDang(Math.min(so - 1, Math.floor(p * so)));
    };
    const cuon = () => {
      if (!khungHinh) khungHinh = requestAnimationFrame(tinh);
    };
    tinh();
    window.addEventListener("scroll", cuon, { passive: true });
    window.addEventListener("resize", cuon);
    return () => {
      cancelAnimationFrame(khungHinh);
      window.removeEventListener("scroll", cuon);
      window.removeEventListener("resize", cuon);
    };
  }, [so]);

  /** Bấm một mũi tên: cuộn trang tới giữa đoạn của bước đó. */
  const toi = (i: number) => {
    const q = doQuang();
    if (q) cuonToiViTri(window.scrollY - q.daDi + (q.tong * (i + 0.5)) / so);
  };

  return (
    <div ref={khung} className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-none">
        {ds.map((b, i) => (
          <button
            key={b.id}
            type="button"
            aria-current={i === dang ? "step" : undefined}
            onClick={() => toi(i)}
            className={cn(
              "relative flex h-12 flex-1 items-center justify-center gap-1.5 overflow-hidden text-[0.8125rem] font-semibold whitespace-nowrap transition-colors duration-300",
              i === 0 ? `rounded-l-xl pr-3 pl-1 ${CAT_DAU}` : `-ml-2.5 pr-2 pl-5 ${i === so - 1 ? `rounded-r-xl ${CAT_CUOI}` : CAT_GIUA}`,
              i === dang ? "bg-brand text-white" : i < dang ? "bg-brand-vien text-brand-dam" : "bg-brand-nhat text-brand-dam",
            )}
          >
            <b className="grid size-5.5 flex-none place-items-center rounded-full bg-white text-xs text-brand">{i + 1}</b>
            {/* Tên ngắn của bước: phần trước dấu phẩy, vd "Khảo sát, gom dữ liệu". */}
            {b.tieuDe.split(",")[0]}
            {i === dang ? (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1/3 animate-lot-sang bg-linear-to-r from-transparent via-white/40 to-transparent motion-reduce:hidden"
              />
            ) : null}
          </button>
        ))}
      </div>

      <div aria-hidden="true" className="mt-2.5 h-1 flex-none overflow-hidden rounded-full bg-line">
        <i ref={vach} className="block h-full origin-left scale-x-0 rounded-full bg-brand" />
      </div>

      <div className="-mx-1 mt-3 min-h-0 flex-1 overflow-hidden p-1">
        <ol
          className="flex h-full gap-2 transition-transform duration-450 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(calc(${-dang} * (100% + 0.5rem)))` }}
        >
          {ds.map((b, i) => (
            <li
              key={b.id}
              // Thẻ rời đi lùi nhỏ và mờ, thẻ tới tiến lên: chuyển bước như lật chồng thẻ, không trượt phẳng.
              className={cn(
                "bong-the flex w-full flex-none flex-col overflow-hidden rounded-[0.4375rem] border border-line bg-white transition-[scale,opacity] duration-600 ease-muot motion-reduce:transition-none",
                i === dang ? "scale-100 opacity-100" : "scale-[0.92] opacity-40",
              )}
            >
              {/* Ảnh ăn hết phần cao còn lại nên khối luôn kín màn, máy cao hay thấp đều không hở nền. */}
              <div className="relative min-h-0 flex-1 overflow-hidden bg-line">
                <Image
                  src={b.anh}
                  alt={b.moTaAnh}
                  fill
                  sizes="92vw"
                  className={cn(
                    "object-cover transition-[scale] duration-[1.4s] ease-muot motion-reduce:transition-none",
                    i === dang ? "scale-100" : "scale-110",
                  )}
                />
              </div>
              <div className="relative flex-none p-5 pt-8">
                <span className="absolute -top-6 left-5 grid size-12 place-items-center rounded-2xl border-3 border-white bg-brand text-white">
                  <NetBuoc thuTu={i} className="size-5.5" />
                </span>
                <span aria-hidden="true" className="absolute top-1 right-4 text-[4.5rem] leading-none font-semibold tracking-tighter text-brand/8">
                  {i + 1}
                </span>
                <span className="mb-1 block text-xs font-semibold text-brand">{chu("Bước {so}", { so: i + 1 })}</span>
                <h3 className="text-lg">{b.tieuDe}</h3>
                {/* Chừa lề phải cho nút liên hệ nổi. */}
                <p className="mt-1.5 pr-9 text-[0.9375rem] text-txt">{b.moTa}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-2 flex flex-none items-center justify-center gap-1.5 text-xs text-mute">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
          <path d="M6 9l6 6 6-6" />
        </svg>
        {dang < so - 1 ? chu("Cuộn xuống để sang bước tiếp") : chu("Bước cuối, cuộn xuống để xem tiếp")}
      </p>
    </div>
  );
}
