"use client";

import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { NutBam, NutLienKet } from "@/components/ui/NutBam";

/**
 * Nút ở header. Ẩn hiện theo màn bằng span bọc ngoài, vì NutBam luôn có `inline-flex`
 * và class `hidden` đặt thẳng trên nút không thắng được nó.
 */
export function HeaderNut() {
  const batDangNhap = useGiaoDienStore((s) => s.batDangNhap);
  return (
    <>
      <span className="hidden lg:contents">
        <NutBam kieu="vien" className="min-h-9.5 whitespace-nowrap" onClick={batDangNhap} aria-haspopup="dialog">
          Đăng nhập
        </NutBam>
      </span>
      <span className="hidden xsm:contents">
        <NutLienKet href="/#lien-he" className="min-h-9.5 whitespace-nowrap">
          Liên hệ tư vấn
        </NutLienKet>
      </span>
    </>
  );
}
