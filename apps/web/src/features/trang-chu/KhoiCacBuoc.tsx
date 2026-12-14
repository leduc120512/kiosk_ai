import type { BuocTrienKhai } from "@kiosk-web/shared/types";
import { Khoi } from "@/components/ui/Khoi";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { TienTrinhBuoc } from "./TienTrinhBuoc";

/** 3 bước triển khai: đường nối đổ màu theo thanh cuộn, tới bước nào bước đó sáng lên (TienTrinhBuoc). */
export function KhoiCacBuoc({ ds }: { ds: BuocTrienKhai[] }) {
  return (
    <Khoi id="cach-lam" nenXam className="relative overflow-hidden">
      {/* Chữ nền kiểu "PROCESS" của mẫu tham khảo: chỉ nét viền, nằm sát đáy khối, không đè tiêu đề. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.18em] text-center text-[4.5rem] leading-none font-bold tracking-tight whitespace-nowrap text-transparent select-none [-webkit-text-stroke:0.0625rem_var(--color-line)] md:text-[11rem]"
      >
        QUY TRÌNH
      </span>
      <TieuDeKhoi
        tieuDe={
          <>
            Bắt đầu trong <span className="text-brand">3 bước</span>
          </>
        }
        moTa="Bạn không cần đội kỹ thuật. Chúng tôi làm cùng bạn từ đầu đến khi chạy ổn."
      />
      <TienTrinhBuoc ds={ds} />
    </Khoi>
  );
}
