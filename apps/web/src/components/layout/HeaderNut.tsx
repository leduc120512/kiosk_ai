"use client";

import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { NutBam, NutLienKet } from "@/components/ui/NutBam";
import { taiHopDangNhap, taiHopLienHe } from "./CacHopTaiSau";

/** Rê chuột, focus (cả chạm, vì pointerenter chạy trước click): tải trước code của hộp sắp mở. */
const taiTruoc = (tai: () => Promise<unknown>) => ({ onPointerEnter: () => void tai(), onFocus: () => void tai() });

/**
 * Nút ở header. Ẩn hiện theo màn bằng span bọc ngoài, vì NutBam luôn có `inline-flex`
 * và class `hidden` đặt thẳng trên nút không thắng được nó.
 * Dưới 1024px: đăng nhập là nút biểu tượng tròn (cùng cỡ nút tìm kiếm). Dưới 640px: nút "Tư vấn" gọn, mở popup liên hệ.
 */
export function HeaderNut() {
  const batDangNhap = useGiaoDienStore((s) => s.batDangNhap);
  const batLienHe = useGiaoDienStore((s) => s.batLienHe);
  return (
    <>
      <button
        type="button"
        aria-label="Đăng nhập"
        aria-haspopup="dialog"
        onClick={batDangNhap}
        {...taiTruoc(taiHopDangNhap)}
        className="grid size-10 flex-none place-items-center rounded-full border border-line bg-white text-ink transition hover:bg-soft lg:hidden"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      </button>
      <span className="contents sm:hidden">
        <NutBam className="min-h-10 px-4 text-[0.8125rem] whitespace-nowrap" onClick={batLienHe} aria-haspopup="dialog" {...taiTruoc(taiHopLienHe)}>
          Tư vấn
        </NutBam>
      </span>
      <span className="hidden lg:contents">
        <NutBam kieu="vien" className="min-h-9.5 whitespace-nowrap" onClick={batDangNhap} aria-haspopup="dialog" {...taiTruoc(taiHopDangNhap)}>
          Đăng nhập
        </NutBam>
      </span>
      <span className="hidden sm:contents">
        <NutLienKet href="/#lien-he" className="min-h-9.5 whitespace-nowrap">
          Liên hệ tư vấn
        </NutLienKet>
      </span>
    </>
  );
}
