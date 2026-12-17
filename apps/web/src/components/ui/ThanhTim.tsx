"use client";

import type { FormEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { LOP_CHU_THANH_TIM, LOP_NHAN_THANH_TIM, LOP_O_THANH_TIM } from "./OChon";

interface ThanhTimProps {
  /** Trang nhận form khi trình duyệt chưa tải xong JS. */
  duongDan: string;
  /** Tên cho trình đọc màn hình, vd "Tìm bài viết". */
  nhan: string;
  /** Nhãn trong ô gõ chữ. */
  nhanO: string;
  goiY: string;
  tuKhoa: string;
  onDoiTuKhoa: (v: string) => void;
  /** Các OChon kiểu "thanh-tim". */
  children: ReactNode;
}

/**
 * Hàng ô lọc đặt ngay trên danh sách: ô gõ chữ và các ô chọn. Danh sách lọc ngay khi gõ hoặc chọn nên không có nút tìm.
 * Đủ chỗ thì một hàng, hẹp hơn thì ô gõ chữ tự chiếm trọn hàng trên.
 */
export function ThanhTim({ duongDan, nhan, nhanO, goiY, tuKhoa, onDoiTuKhoa, children }: ThanhTimProps) {
  function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Điện thoại: đóng bàn phím để lộ danh sách.
    if (matchMedia("(pointer: coarse)").matches && document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  return (
    <form action={duongDan} onSubmit={gui} role="search" aria-label={nhan} className="mb-5 flex flex-wrap gap-2 sm:mb-8 sm:gap-3">
      <label className={cn(LOP_O_THANH_TIM, "flex-[1_1_18rem] cursor-text")}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 flex-none fill-none stroke-mute stroke-[1.8] [stroke-linecap:round]">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span className={LOP_CHU_THANH_TIM}>
          <span className={LOP_NHAN_THANH_TIM}>{nhanO}:</span>
          <input
            name="q"
            type="search"
            enterKeyHint="search"
            value={tuKhoa}
            onChange={(e) => onDoiTuKhoa(e.target.value)}
            placeholder={goiY}
            autoComplete="off"
            className="block w-full min-w-0 flex-1 bg-transparent text-base font-semibold text-ink outline-none placeholder:font-normal placeholder:text-mute"
          />
        </span>
      </label>
      <div className="grid min-w-0 flex-[2_1_45rem] grid-cols-2 gap-2 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none sm:gap-3">{children}</div>
    </form>
  );
}
