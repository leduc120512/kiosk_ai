import type { GoiDichVu } from "@kiosk-web/shared/types";
import { Khoi } from "@/components/ui/Khoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { cn } from "@/lib/cn";

/**
 * Bảng giá dạng bảng so sánh: một khung, chia cột bằng đường kẻ mảnh (web), xếp chồng (mobile).
 * Cố ý tiết chế: không thẻ nổi, không quầng sáng, không ô biểu tượng. Đẹp nhờ chữ và căn hàng:
 * tên gói, giá, nút, danh sách thẳng hàng giữa các cột.
 * Gói nổi bật (noiBat): vạch xanh mảnh mép trên, nền xám rất nhạt, dòng chữ nhỏ.
 */
export function KhoiBangGia({ ds }: { ds: GoiDichVu[] }) {
  return (
    <Khoi id="goi">
      <TieuDeKhoi
        tieuDe={
          <>
            Gói giải pháp <span className="text-brand">vừa với quy mô</span> của bạn
          </>
        }
        moTa="Chạy nhanh trên cloud, hoặc xây phiên bản riêng đặt trên máy chủ của bạn."
      />
      <div
        data-aos="fade-up"
        className="grid divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white md:grid-cols-3 md:divide-x md:divide-y-0"
      >
        {ds.map((g, i) => (
          <article key={g.id} className={cn("relative flex flex-col p-7 md:p-9 lg:p-10", g.noiBat && "bg-soft/70")}>
            {g.noiBat ? <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.75 bg-brand" /> : null}

            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-lg">{g.ten}</h3>
              <span className="text-sm text-mute tabular-nums">0{i + 1}</span>
            </div>
            <p className={cn("mt-1 h-5 text-sm font-medium", g.noiBat ? "text-brand" : "invisible")}>Được chọn nhiều nhất</p>
            <p className="mt-3 min-h-[3.2em] text-[0.9375rem] leading-relaxed text-txt">{g.moTa}</p>

            <p className="mt-8 text-[2.5rem] leading-none font-semibold tracking-tight">{g.gia}</p>
            <p className="mt-2.5 text-sm text-mute">{g.ghiChuGia}</p>

            <NutLienKet href="#lien-he" kieu={g.noiBat ? "dac" : "vien"} className="mt-8 w-full">
              {g.nutBam}
            </NutLienKet>

            <p className="mt-9 border-t border-line pt-7 text-xs font-semibold tracking-[0.12em] text-mute uppercase">Bao gồm</p>
            <ul className="mt-4 grid gap-3 text-[0.9375rem] text-txt">
              {g.quyenLoi.map((q) => (
                <li key={q} className="flex items-start gap-3">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="mt-0.5 size-4.5 flex-none fill-none stroke-brand stroke-[2.2] [stroke-linecap:round] [stroke-linejoin:round]"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  {q}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-mute">Nội dung các gói là mẫu để bàn, giá và hạn mức chờ Kiosk AI chốt.</p>
    </Khoi>
  );
}
