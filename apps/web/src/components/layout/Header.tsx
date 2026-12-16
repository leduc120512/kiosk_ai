import Image from "next/image";
import Link from "next/link";
import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { HeaderNut } from "./HeaderNut";
import { LinkMenu } from "./LinkMenu";
import { NavMobile } from "./NavMobile";
import { ThanhTimKiem } from "./ThanhTimKiem";
import { VoHeader } from "./VoHeader";

/**
 * Header cố định trên cùng (fixed), cuộn xuống thì ẩn, cuộn lên thì hiện (VoHeader). Phần tĩnh render ở server,
 * chỉ các nút bấm là client (LinkMenu, ThanhTimKiem, HeaderNut, NavMobile).
 * Dưới 1024px: hai hàng, hàng dưới là menu vuốt ngang (NavMobile), không có menu thả xuống.
 * Chiều cao header nằm ở biến --cao-header (globals.css); đổi chiều cao hàng thì sửa cả biến đó.
 * Nền trắng đặc, KHÔNG dùng backdrop-blur: header luôn hiện nên blur phải vẽ lại ở mọi khung hình, máy yếu rất giật.
 */
export function Header() {
  return (
    <VoHeader className="fixed inset-x-0 top-0 z-30 border-b border-line/70 bg-white font-tieu-de">
      <div className="khung relative flex h-14 items-center gap-2 sm:h-19 sm:gap-9">
        <Link href="/" className="flex-none" aria-label={`${CAU_HINH_SITE.tenDayDu}, về trang chủ`}>
          {/* width, height là cỡ HIỂN THỊ, để next/image trả bản nhỏ; ghi cỡ ảnh gốc thì trình duyệt tải bản rộng 1920px. */}
          <Image src="/images/logo.webp" alt={CAU_HINH_SITE.tenDayDu} width={164} height={50} preload className="h-9 w-auto sm:h-12.5" />
        </Link>

        {/* Từ 1024px: menu ngang cùng hàng logo. Dưới 1024px ẩn, dùng hàng menu NavMobile. Khoảng cách co theo màn để 5 mục vừa một dòng từ 1024px. */}
        <nav aria-label="Menu chính" className="ml-2 hidden gap-[min(1.875rem,2.54vw-1rem)] text-[0.9375rem] font-medium whitespace-nowrap text-txt lg:flex">
          {CAU_HINH_SITE.menuChinh.map((m) => (
            <LinkMenu key={m.duongDan} {...m} />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
          <ThanhTimKiem />
          <HeaderNut />
        </div>
      </div>
      <NavMobile />
    </VoHeader>
  );
}
