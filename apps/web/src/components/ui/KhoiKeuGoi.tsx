import type { ReactNode } from "react";
import { AnhTheoMan } from "./AnhTheoMan";

interface KhoiKeuGoiProps {
  tieuDe: string;
  moTa: string;
  /** Các nút: kieu="trang" cho nút chính, kieu="vien-toi" cho nút phụ. */
  children: ReactNode;
  /** Ảnh nền .webp trong public/images, lộ ra ở nửa phải. */
  anh?: string;
  /** Ảnh riêng cho mobile (dưới 640px), khung 3:2. Thiếu thì mobile dùng `anh`. Kích thước: docs/ANH.md. */
  anhMobile?: string;
}

/** Banner kêu gọi nền tối có ảnh, ở cuối trang con. */
export function KhoiKeuGoi({ tieuDe, moTa, children, anh = "/images/demo/van-phong-sang.webp", anhMobile }: KhoiKeuGoiProps) {
  return (
    <div
      data-aos="fade-up"
      className="relative isolate grid gap-6 overflow-hidden rounded-3xl bg-ink p-6 text-white sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8 sm:px-14 sm:py-18"
    >
      <AnhTheoMan anh={anh} anhMobile={anhMobile} alt="" sizesWeb="85vw" className="-z-2 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-1 bg-ink/80 sm:bg-transparent sm:bg-linear-to-r sm:from-ink/95 sm:from-30% sm:to-brand-dam/80" />
      <div className="grid gap-2.5">
        <h2 className="max-w-[26ch] text-2xl leading-tight sm:text-3xl">{tieuDe}</h2>
        <p className="max-w-[56ch] text-[0.9375rem] text-pretty text-white/85">{moTa}</p>
      </div>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </div>
  );
}
