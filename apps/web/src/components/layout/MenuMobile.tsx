"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";

/** Menu thu gọn cho màn dưới lg (mobile, máy tính bảng): từ md menu ngang 4 mục chưa đủ chỗ. */
export function MenuMobile() {
  const mo = useGiaoDienStore((s) => s.moMenuMobile);
  const datMo = useGiaoDienStore((s) => s.datMenuMobile);
  const batDangNhap = useGiaoDienStore((s) => s.batDangNhap);
  const duongDan = usePathname();

  // Đổi trang thì đóng menu.
  useEffect(() => datMo(false), [duongDan, datMo]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="grid size-10 place-items-center rounded-full border border-line bg-white"
        aria-label={mo ? "Đóng menu" : "Mở menu"}
        aria-expanded={mo}
        aria-controls="menu-mobile"
        onClick={() => datMo(!mo)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
          <path d={mo ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
      </button>

      <nav
        id="menu-mobile"
        aria-label="Menu chính"
        hidden={!mo}
        className="absolute inset-x-0 top-full border-t border-line bg-white shadow-lg"
      >
        <div className="khung grid py-2">
          {CAU_HINH_SITE.menuChinh.map((m) => (
            <Link key={m.duongDan} href={m.duongDan} className="border-b border-soft py-3 font-medium last:border-0">
              {m.nhan}
            </Link>
          ))}
          <button type="button" className="py-3 text-left font-medium text-brand" onClick={batDangNhap}>
            Đăng nhập
          </button>
        </div>
      </nav>
    </div>
  );
}
