import type { BuocTrienKhai } from "@kiosk-ai/shared/types";
import { ChiMobile, ChiWeb } from "@/components/ui/ChiManHinh";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { chu, chuNoi } from "@/lib/chu";
import { CacBuocGhim } from "./CacBuocGhim";
import { TienTrinhBuoc } from "./TienTrinhBuoc";

/**
 * 3 bước triển khai.
 * Web: ba bước nằm ngang, đường nối đổ màu khi khối hiện ra (TienTrinhBuoc).
 * Mobile: khối ghim dưới header và phủ kín màn (ảnh của bước chiếm hết phần còn trống), cuộn tiếp thì đổi bước (CacBuocGhim),
 * hết bước 3 thì khối bên dưới đẩy lên. Phần ghim là `sticky`, nên khối bọc ngoài
 * KHÔNG được có overflow-hidden ở mobile; khoảng trống cuối khối chính là quãng cuộn lúc ghim.
 */
export function KhoiCacBuoc({ ds }: { ds: BuocTrienKhai[] }) {
  if (ds.length === 0) return null;
  return (
    <section id="cach-lam" data-ghim className="xen-ke relative bg-soft sm:overflow-hidden">
      {/* Chữ nền kiểu "PROCESS" của mẫu tham khảo: chỉ nét viền, nằm sát đáy khối, không đè tiêu đề. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.18em] hidden text-center text-[11rem] leading-none font-bold tracking-tight whitespace-nowrap text-transparent select-none [-webkit-text-stroke:0.0625rem_var(--color-line)] sm:block"
      >
        {chu("QUY TRÌNH")}
      </span>
      {/* Bám ngay dưới header (--cao-header); header ẩn khi cuộn xuống thì dịch lên top-0 theo. */}
      <div data-ghim-noi-dung className="khung sticky top-(--cao-header) flex h-[max(calc(100lvh-var(--cao-header)),31rem)] transition-[top] duration-300 ease-out header-an:top-0 motion-reduce:transition-none flex-col pt-6 pb-4 sm:static sm:block sm:h-auto sm:py-20">
        <TieuDeKhoi
          className="mb-4"
          tieuDe={chuNoi("Bắt đầu trong **3 bước**")}
          moTa={chu("Bạn không cần đội kỹ thuật. Chúng tôi làm cùng bạn từ đầu đến khi chạy ổn.")}
        />
        <ChiWeb>
          <TienTrinhBuoc ds={ds} />
        </ChiWeb>
        <ChiMobile className="flex min-h-0 flex-1 flex-col">
          <CacBuocGhim ds={ds} />
        </ChiMobile>
      </div>
      <div aria-hidden="true" className="h-180 sm:hidden" />
    </section>
  );
}
