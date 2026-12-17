import Link from "next/link";
import type { KhoaBieuTuong } from "@kiosk-web/shared/types";
import { BieuTuong } from "./BieuTuong";

interface TheGonProps {
  href: string;
  prefetch?: false;
  bieuTuong: KhoaBieuTuong;
  ten: string;
  moTa: string;
}

/** Thẻ link gọn: biểu tượng, tên, một câu. Mobile một dòng có mũi tên, desktop là ô trong lưới. */
export function TheGon({ href, prefetch, bieuTuong, ten, moTa }: TheGonProps) {
  return (
    <Link
      href={href}
      prefetch={prefetch}
      className="bong-the flex h-full items-center gap-3.5 rounded-2xl border border-line bg-white p-3.5 transition duration-300 active:scale-[0.98] hover:-translate-y-0.5 hover:border-brand-vien hover:shadow-xl hover:shadow-brand/10 sm:items-start sm:p-5"
    >
      <BieuTuong khoa={bieuTuong} />
      <span className="min-w-0 flex-1">
        <b className="block leading-snug font-semibold">{ten}</b>
        <small className="mt-0.5 line-clamp-2 block text-[0.8125rem] leading-normal text-pretty text-txt sm:mt-1 sm:line-clamp-none sm:text-sm">{moTa}</small>
      </span>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 flex-none fill-none stroke-mute stroke-2 [stroke-linecap:round] [stroke-linejoin:round] sm:hidden">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  );
}
