import type { GoiDichVu } from "@kiosk-web/shared/types";
import { TheNghieng } from "@/components/motion/TheNghieng";
import { Khoi } from "@/components/ui/Khoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { cn } from "@/lib/cn";

/**
 * Bảng giá: ba thẻ cạnh nhau (web), xếp chồng (mobile). Lúc đứng yên thẻ phẳng, không bóng đổ;
 * di chuột vào thì thẻ nghiêng 3D theo con trỏ, giá và nút nổi lên (TheNghieng).
 * Tên gói, giá, nút, danh sách thẳng hàng giữa các thẻ.
 * Gói nổi bật (noiBat): vạch xanh mảnh mép trên, nền xám rất nhạt, nhãn nhỏ cạnh tên gói.
 * Dòng giá nói CÁCH TÍNH GIÁ ("Theo mức sử dụng"), không ghi "Liên hệ": nút ngay dưới đã là lời mời liên hệ.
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
      <div data-aos="fade-up" className="grid gap-5 md:grid-cols-3">
        {ds.map((g) => (
          <article key={g.id}>
            <TheNghieng
              className={cn("flex flex-col border border-line bg-white p-7 lg:p-9", g.noiBat && "border-brand-vien bg-soft")}
              lopNen={g.noiBat ? <span className="absolute inset-x-0 top-0 h-0.75 bg-brand" /> : null}
            >
              {/* min-h bằng chiều cao nhãn để tên gói thẳng hàng giữa các cột. */}
              <div className="noi-3d flex min-h-7 items-center justify-between gap-3">
                <h3 className="text-xl">{g.ten}</h3>
                {g.noiBat ? (
                  <span className="rounded-full bg-brand-nhat px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-brand">Được chọn nhiều nhất</span>
                ) : null}
              </div>
              <p className="relative mt-2.5 text-[0.9375rem] leading-relaxed text-txt md:min-h-[3.25em]">{g.moTa}</p>

              <div className="noi-3d-cao mt-6 md:mt-7">
                <p className="text-[1.625rem] leading-tight font-semibold tracking-tight">{g.gia}</p>
                <p className="mt-1.5 text-sm text-mute">{g.ghiChuGia}</p>
              </div>

              {/* Bọc ngoài nút: nút có transform riêng khi di chuột. */}
              <div className="noi-3d-cao mt-6 md:mt-7">
                <NutLienKet href="#lien-he" kieu={g.noiBat ? "dac" : "vien"} className="w-full">
                  {g.nutBam}
                </NutLienKet>
              </div>

              <p className="relative mt-8 border-t border-line pt-6 text-xs font-semibold tracking-[0.12em] text-mute uppercase">Bao gồm</p>
              <ul className="relative mt-4 grid gap-3 text-[0.9375rem] text-txt">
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
            </TheNghieng>
          </article>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-mute">Nội dung các gói là mẫu để bàn, giá và hạn mức chờ Kiosk AI chốt.</p>
    </Khoi>
  );
}
