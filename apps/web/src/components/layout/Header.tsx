import Image from "next/image";
import Link from "next/link";
import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { HeaderNut } from "./HeaderNut";
import { MenuMobile } from "./MenuMobile";
import { ThanhTimKiem } from "./ThanhTimKiem";

/**
 * Header cố định trên cùng (fixed, nằm ngoài CuonMuot). Phần tĩnh render ở server,
 * chỉ các nút bấm là client (ThanhTimKiem, HeaderNut, MenuMobile).
 * data-header-co-dinh: CuonMuot đo chiều cao này để chừa chỗ khi cuộn tới một khối.
 */
export function Header() {
  return (
    <header data-header-co-dinh className="fixed inset-x-0 top-0 z-30 border-b border-line/70 bg-white/90 backdrop-blur-md">
      <div className="khung relative flex h-16 items-center gap-6 md:h-19 md:gap-9">
        <Link href="/" className="flex-none" aria-label={`${CAU_HINH_SITE.tenDayDu}, về trang chủ`}>
          <Image src="/images/logo.webp" alt={CAU_HINH_SITE.tenDayDu} width={1625} height={497} preload className="h-10 w-auto md:h-12.5" />
        </Link>

        {/* GIAO DIỆN WEB: menu ngang. Mobile ẩn, dùng MenuMobile. */}
        <nav aria-label="Menu chính" className="ml-2 hidden gap-7.5 text-[0.9375rem] font-medium text-txt lg:flex">
          {CAU_HINH_SITE.menuChinh.map((m) => (
            <Link
              key={m.duongDan}
              href={m.duongDan}
              className="relative py-1.5 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform hover:text-ink hover:after:scale-x-100"
            >
              {m.nhan}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          <ThanhTimKiem />
          <HeaderNut />
          <MenuMobile />
        </div>
      </div>
    </header>
  );
}
