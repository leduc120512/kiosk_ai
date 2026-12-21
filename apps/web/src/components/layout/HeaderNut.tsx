"use client";

import { useGiaoDienStore } from "@kiosk-ai/shared/stores";
import { NutBam, NutLienKet } from "@/components/ui/NutBam";
import { chu } from "@/lib/chu";
import { taiHopDangNhap } from "./CacHopTaiSau";

/** Rê chuột, focus (cả chạm, vì pointerenter chạy trước click): tải trước code của hộp sắp mở. */
export const taiTruoc = (tai: () => Promise<unknown>) => ({ onPointerEnter: () => void tai(), onFocus: () => void tai() });

/**
 * Nút ở header. Ẩn hiện theo màn bằng span bọc ngoài, vì NutBam luôn có `inline-flex`
 * và class `hidden` đặt thẳng trên nút không thắng được nó.
 * Dưới 1168px: đăng nhập nằm trong MenuMobile; dưới 640px nút tư vấn cũng ở trong đó.
 */
export function HeaderNut() {
  const batDangNhap = useGiaoDienStore((s) => s.batDangNhap);
  return (
    <>
      <span className="hidden min-[73rem]:contents">
        <NutBam kieu="vien" className="min-h-9.5 whitespace-nowrap" onClick={batDangNhap} aria-haspopup="dialog" {...taiTruoc(taiHopDangNhap)}>
          {chu("Đăng nhập")}
        </NutBam>
      </span>
      <span className="hidden sm:contents">
        <NutLienKet href="/#lien-he" className="min-h-9.5 whitespace-nowrap">
          {chu("Liên hệ tư vấn")}
        </NutLienKet>
      </span>
    </>
  );
}
