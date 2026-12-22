"use client";

import { useEffect, useRef, useState } from "react";
import { useGiaoDienStore } from "@/stores";
import { chu } from "@/lib/chu";
import { coDauPhien, dangXuatQuanTri, hoiPhien } from "@/lib/phien-quan-tri";

/** Đọc trạng thái đăng nhập quản trị vào store (đặt một lần ở HeaderNut). */
export function useDocPhien() {
  const datQuanTri = useGiaoDienStore((s) => s.datQuanTri);
  const tatDangNhap = useGiaoDienStore((s) => s.tatDangNhap);
  useEffect(() => {
    const doc = () => {
      if (!coDauPhien()) return datQuanTri(null);
      if (!useGiaoDienStore.getState().quanTri) datQuanTri({ ten: "" });
      hoiPhien().then(datQuanTri, () => undefined);
    };
    doc();
    // Bấm Back từ trang quản trị: trình duyệt dựng lại trang cũ nguyên trạng (hộp đăng nhập còn mở), nên đóng hộp và đọc lại.
    const veLai = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      tatDangNhap();
      doc();
    };
    window.addEventListener("pageshow", veLai);
    return () => window.removeEventListener("pageshow", veLai);
  }, [datQuanTri, tatDangNhap]);
}

/** Đăng xuất ngay trên web, ở lại trang đang xem. */
export function useDangXuat() {
  const datQuanTri = useGiaoDienStore((s) => s.datQuanTri);
  const hienThongBao = useGiaoDienStore((s) => s.hienThongBao);
  return async () => {
    if (await dangXuatQuanTri()) datQuanTri(null);
    else hienThongBao(chu("Chưa đăng xuất được, thử lại sau."));
  };
}

const LOP_DONG = "flex min-h-10 w-full items-center rounded-lg px-3 text-left text-sm text-txt transition hover:bg-soft hover:text-ink";

/** Nút hình người ở header khi đã đăng nhập: tên, vào quản trị, đổi mật khẩu, đăng xuất. Trang quản trị là app khác nên dùng <a>. */
export function NutTaiKhoan({ ten }: { ten: string }) {
  const [mo, datMo] = useState(false);
  const vo = useRef<HTMLDivElement>(null);
  const nut = useRef<HTMLButtonElement>(null);
  const dangXuat = useDangXuat();

  useEffect(() => {
    if (!mo) return;
    const ngoai = (e: PointerEvent) => e.target instanceof Node && !vo.current?.contains(e.target) && datMo(false);
    const phim = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      datMo(false);
      nut.current?.focus();
    };
    document.addEventListener("pointerdown", ngoai);
    document.addEventListener("keydown", phim);
    return () => {
      document.removeEventListener("pointerdown", ngoai);
      document.removeEventListener("keydown", phim);
    };
  }, [mo]);

  return (
    <div ref={vo} className="relative">
      <button
        ref={nut}
        type="button"
        aria-expanded={mo}
        aria-label={chu("Tài khoản quản trị")}
        onClick={() => datMo((v) => !v)}
        className="grid size-9.5 place-items-center rounded-full bg-brand-nhat text-brand transition hover:shadow-md"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      </button>
      {mo ? (
        <div className="absolute top-full right-0 mt-2 w-56 rounded-2xl border border-line bg-white p-1.5 shadow-lg">
          {ten ? <p className="truncate border-b border-line px-3 pt-1.5 pb-2.5 text-sm font-medium text-ink">{ten}</p> : null}
          <a href="/quan-tri" className={`${LOP_DONG} mt-1`}>
            {chu("Vào trang quản trị")}
          </a>
          <a href="/quan-tri/doi-mat-khau" className={LOP_DONG}>
            {chu("Đổi mật khẩu")}
          </a>
          <button type="button" className={LOP_DONG} onClick={dangXuat}>
            {chu("Đăng xuất")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
