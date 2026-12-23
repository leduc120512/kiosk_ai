"use client";

import { useGiaoDienStore } from "@/stores";
import { lopNut, NutBam, NutLienKet } from "@/components/ui/NutBam";
import { chu } from "@/lib/chu";
import { taiHopDangNhap } from "./CacHopTaiSau";
import { NutTaiKhoan, useDocPhien } from "./NutTaiKhoan";

/** Rê chuột, focus (cả chạm, vì pointerenter chạy trước click): tải trước code của hộp sắp mở. */
export const taiTruoc = (tai: () => Promise<unknown>) => ({ onPointerEnter: () => void tai(), onFocus: () => void tai() });

/**
 * Nút ở header. Ẩn hiện theo màn bằng span bọc ngoài, vì NutBam luôn có `inline-flex`
 * và class `hidden` đặt thẳng trên nút không thắng được nó.
 * Đã đăng nhập thì nút Đăng nhập đổi thành nút Quản trị kèm nút tài khoản.
 * Dưới 1216px: đăng nhập nằm trong MenuMobile; dưới 640px nút tư vấn cũng ở trong đó.
 */
export function HeaderNut() {
  const batDangNhap = useGiaoDienStore((s) => s.batDangNhap);
  const quanTri = useGiaoDienStore((s) => s.quanTri);
  useDocPhien();
  return (
    <>
      <span className="hidden min-[76rem]:contents">
        {quanTri ? (
          <>
            <a href="/quan-tri" className={lopNut("vien", "min-h-9.5 whitespace-nowrap")}>
              {chu("Quản trị")}
            </a>
            <NutTaiKhoan ten={quanTri.ten} />
          </>
        ) : (
          <NutBam kieu="vien" className="min-h-9.5 whitespace-nowrap" onClick={batDangNhap} aria-haspopup="dialog" {...taiTruoc(taiHopDangNhap)}>
            {chu("Đăng nhập")}
          </NutBam>
        )}
      </span>
      <span className="hidden sm:contents">
        <NutLienKet href="/#lien-he" className="min-h-9.5 whitespace-nowrap">
          {chu("Liên hệ tư vấn")}
        </NutLienKet>
      </span>
    </>
  );
}
