import Image from "next/image";
import Link from "next/link";
import { laySite } from "@kiosk-ai/shared/utils";
import { chu } from "@/lib/chu";
import { layMenuHeader } from "@/lib/menu";
import { BangMenu } from "./BangMenu";
import { HeaderNut } from "./HeaderNut";
import { MenuMobile } from "./MenuMobile";
import { MenuNgang } from "./MenuNgang";
import { ThanhTimKiem } from "./ThanhTimKiem";
import { VoHeader } from "./VoHeader";

/**
 * Header cố định trên cùng (fixed), cuộn xuống thì ẩn, cuộn lên thì hiện (VoHeader). Phần tĩnh render ở server,
 * chỉ các nút bấm là client (MenuNgang, ThanhTimKiem, HeaderNut, MenuMobile).
 * Dưới 1216px (76rem), hoặc Ctrl + zoom từ 300%: menu nằm sau nút ba gạch, bấm mới đổ ra (MenuMobile); mốc là tiền tố `ngang:` ở globals.css. Chủ site không dùng menu vuốt ngang (chốt 17/12/2026).
 * Rê chuột vào Giải pháp, Tin tức, Tuyển dụng, Chính sách thì đổ danh sách xuống (BangMenu), dữ liệu lấy ở lib/menu.ts.
 * Chiều cao header nằm ở biến --cao-header (globals.css); đổi chiều cao hàng thì sửa cả biến đó.
 * Nền trắng đặc, KHÔNG dùng backdrop-blur: header luôn hiện nên blur phải vẽ lại ở mọi khung hình, máy yếu rất giật.
 */
export async function Header() {
  const menu = await layMenuHeader();
  const site = laySite();
  return (
    <VoHeader className="fixed inset-x-0 top-0 z-30 border-b border-line/70 bg-white font-tieu-de">
      <div className="khung relative flex h-16 items-center gap-6 sm:h-19">
        <Link href="/" className="flex-none" aria-label={chu("{ten}, về trang chủ", { ten: site.tenDayDu })}>
          {/* width, height là cỡ HIỂN THỊ, để next/image trả bản nhỏ; ghi cỡ ảnh gốc thì trình duyệt tải bản rộng 1920px. */}
          <Image src="/images/logo-kiosk-ai.webp" alt={site.tenDayDu} width={161} height={50} preload className="h-10 w-auto sm:h-12.5" />
        </Link>

        {/* Từ 76rem (1216px, tiền tố `ngang:`): menu ngang cùng hàng logo, dưới mức đó 7 mục không đủ chỗ nên ẩn, dùng MenuMobile. Khoảng cách co theo màn. */}
        <MenuNgang
          ds={menu.map((m) => ({
            nhan: m.nhan,
            duongDan: m.duongDan,
            trangCon: m.duongDan ? undefined : m.nhom?.flatMap((n) => n.ds.map((d) => d.duongDan)),
            bang: m.nhom ? <BangMenu m={m} /> : undefined,
          }))}
          className="hidden gap-[min(1.875rem,2.9vw-1.4rem)] self-stretch text-[0.9375rem] font-medium whitespace-nowrap text-txt ngang:flex"
        />

        <div className="ml-auto flex items-center gap-2.5">
          <ThanhTimKiem />
          <HeaderNut />
          <MenuMobile menu={menu} />
        </div>
      </div>
    </VoHeader>
  );
}
