"use client";

import type { FormEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { NutBam } from "./NutBam";
import { LOP_O_THANH_TIM } from "./OChon";

interface ThanhTimProps {
  /** Trang nhận form khi trình duyệt chưa tải xong JS. */
  duongDan: string;
  /** Tên cho trình đọc màn hình, vd "Tìm bài viết". */
  nhan: string;
  /** Nhãn nhỏ trong ô gõ chữ. */
  nhanO: string;
  goiY: string;
  tuKhoa: string;
  onDoiTuKhoa: (v: string) => void;
  onTim: () => void;
  nhanNut: string;
  /** Cột ở màn rộng, vd "lg:grid-cols-[2fr_1fr_1fr_auto]". Dưới đó là lưới 2 cột. */
  lopCot: string;
  /** Các OChon kiểu "thanh-tim". */
  children: ReactNode;
}

/** Biểu tượng đầu ô chọn, ẩn ở mobile cho đủ chỗ chữ. */
export const LOP_BIEU_TUONG_O = "hidden stroke-brand sm:block";

/** Thanh tìm nền trắng đặt trên banner: ô gõ chữ, các ô chọn và nút tìm. */
export function ThanhTim({ duongDan, nhan, nhanO, goiY, tuKhoa, onDoiTuKhoa, onTim, nhanNut, lopCot, children }: ThanhTimProps) {
  function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onTim();
  }
  return (
    <form
      action={duongDan}
      onSubmit={gui}
      role="search"
      aria-label={nhan}
      className={cn("grid grid-cols-2 gap-2 rounded-2xl bg-white p-3 text-ink shadow-2xl shadow-ink/40 sm:gap-2.5 sm:p-3.5", lopCot)}
    >
      <label className={cn(LOP_O_THANH_TIM, "col-span-2 cursor-text lg:col-span-1")}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 flex-none fill-none stroke-brand stroke-[1.8] [stroke-linecap:round]">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-mute">{nhanO}</span>
          <input
            name="q"
            type="search"
            value={tuKhoa}
            onChange={(e) => onDoiTuKhoa(e.target.value)}
            placeholder={goiY}
            autoComplete="off"
            className="block w-full min-w-0 bg-transparent text-base font-medium text-ink outline-none placeholder:font-normal placeholder:text-mute"
          />
        </span>
      </label>
      {children}
      <NutBam type="submit" className="col-span-2 min-h-12 rounded-xl bg-brand px-8 text-base whitespace-nowrap hover:bg-brand/90 lg:col-span-1">
        {nhanNut}
      </NutBam>
    </form>
  );
}
