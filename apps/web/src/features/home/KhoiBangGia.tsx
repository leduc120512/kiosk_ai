import type { GoiDichVu } from "@kiosk-ai/shared/types";
import { TheDoChu } from "@/components/motion/TheDoChu";
import { DaiSlide } from "@/components/slider/DaiSlide";
import { Khoi } from "@/components/ui/Khoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { chu, chuNoi } from "@/lib/chu";
import { cn } from "@/lib/cn";

/**
 * Bảng giá: web là ba thẻ cạnh nhau; mobile là tab và slide, mở sẵn gói nổi bật. Lúc đứng yên thẻ phẳng, không bóng đổ;
 * rê chuột vào thì nền xanh nhạt dâng lên, thẻ nhích lên (TheDoChu).
 * Tên gói, giá, nút, danh sách thẳng hàng giữa các thẻ.
 * Gói nổi bật (noiBat): vạch xanh mảnh mép trên, nền xám rất nhạt, nhãn nhỏ cạnh tên gói.
 * Dòng giá nói CÁCH TÍNH GIÁ ("Theo mức sử dụng"), không ghi "Liên hệ": nút ngay dưới đã là lời mời liên hệ.
 */
export function KhoiBangGia({ ds }: { ds: GoiDichVu[] }) {
  if (ds.length === 0) return null;
  return (
    <Khoi id="goi">
      <TieuDeKhoi
        tieuDe={chuNoi("Gói giải pháp **vừa với quy mô** của bạn", undefined, "whitespace-nowrap text-brand")}
        moTa={chu("Chạy nhanh trên cloud, hoặc xây phiên bản riêng đặt trên máy chủ của bạn.")}
      />
      <div data-aos="fade-up">
        <DaiSlide
          nhan={chu("Các gói dịch vụ")}
          ten={ds.map((g) => g.ten)}
          tab={ds.map((g) => g.ten)}
          tabGiua
          batDau={Math.max(
            0,
            ds.findIndex((g) => g.noiBat),
          )}
          className="sm:grid-cols-3 sm:gap-5"
        >
          {ds.map((g) => (
            <article key={g.id} className="w-full sm:w-auto">
              <TheDoChu
                className={cn(
                  "flex flex-col border border-line bg-white p-5 sm:p-7 lg:p-9",
                  g.noiBat && "border-brand",
                )}
                lopNen={g.noiBat ? <span className="absolute inset-x-0 top-0 h-0.75 bg-brand" /> : null}
              >
                {/* min-h bằng chiều cao nhãn để tên gói thẳng hàng giữa các cột. */}
                <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                  <h3 className="text-lg">{g.ten}</h3>
                  {g.noiBat ? (
                    <span className="rounded-full bg-brand-nhat px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-brand">
                      {chu("Được chọn nhiều nhất")}
                    </span>
                  ) : null}
                </div>
                <p className="relative mt-1.5 min-h-[3.25em] text-sm leading-relaxed text-txt sm:mt-2.5 sm:text-[0.9375rem]">{g.moTa}</p>

                <div className="mt-3 sm:mt-7">
                  <p className="text-[1.375rem] leading-tight font-semibold tracking-tight">{g.gia}</p>
                  <p className="mt-1 text-[0.8125rem] text-mute sm:mt-1.5 sm:text-sm">{g.ghiChuGia}</p>
                </div>

                {/* Bọc ngoài nút: nút có transform riêng khi di chuột. */}
                <div className="mt-4 sm:mt-7">
                  <NutLienKet href="#lien-he" kieu={g.noiBat ? "dac" : "vien"} className="w-full">
                    {g.nutBam}
                  </NutLienKet>
                </div>

                {g.quyenLoi.length > 0 ? (
                  <>
                    <p className="relative mt-8 hidden border-t border-line pt-6 text-xs font-semibold tracking-[0.12em] text-mute uppercase sm:block">
                      {chu("Bao gồm")}
                    </p>
                    <ul className="relative mt-4 grid gap-2 border-t border-line pt-4 text-sm text-txt sm:gap-3 sm:border-0 sm:pt-0 sm:text-[0.9375rem]">
                      {g.quyenLoi.map((q) => (
                        <li key={q} className="flex items-start gap-2.5 sm:gap-3">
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
                  </>
                ) : null}
              </TheDoChu>
            </article>
          ))}
        </DaiSlide>
      </div>
      <p className="mt-2 text-center text-xs text-balance text-mute sm:mt-6 sm:text-sm">
        {chu("Nội dung các gói là mẫu để bàn, giá và hạn mức chờ Kiosk AI chốt.")}
      </p>
    </Khoi>
  );
}
