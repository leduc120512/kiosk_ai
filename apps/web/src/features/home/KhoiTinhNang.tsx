import Link from "next/link";
import type { TinhNang } from "@kiosk-ai/shared/types";
import { ChuThayLop, TheDoChu } from "@/components/motion/TheDoChu";
import { DaiSlide } from "@/components/slider/DaiSlide";
import { BieuTuong } from "@/components/ui/BieuTuong";
import { Khoi } from "@/components/ui/Khoi";
import { chu, chuNoi } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";

const MUI_TEN = "M5 12h14M13 6l6 6-6 6";

/**
 * Thẻ tính năng: mobile là dải slide tự chuyển, hé mép thẻ kế; web là lưới 3 cột, thẻ gọn theo nội dung.
 * Web, rê chuột (TheDoChu): nền xanh nhạt dâng lên, mũi tên góc phải hiện ra, mô tả cuộn lên khuất và câu `chiTiet`
 * cùng dòng "Xem giải pháp" đổ lên thế chỗ (ChuThayLop), thẻ không đổi chiều cao. Mobile: mô tả và dòng đó, không có `chiTiet`.
 * Cả thẻ là link (link ở tiêu đề phủ ra): bấm chỗ nào cũng sang trang, không phải chờ dòng "Xem giải pháp" hiện ra.
 */
export function KhoiTinhNang({ ds }: { ds: TinhNang[] }) {
  if (ds.length === 0) return null;
  return (
    <Khoi id="tinh-nang">
      <TieuDeKhoi
        tieuDe={chuNoi("Chúng tôi làm AI cho **công việc thật** của doanh nghiệp", undefined, "whitespace-nowrap text-brand")}
        moTa={
          <>
            {chu("Từ trợ lý trả lời người dùng đến AI đọc chứng từ, tự động hoá quy trình.")}{" "}
            <span className="hidden sm:inline">{chu("Làm theo đúng hệ thống bạn đang có.")}</span>
          </>
        }
      />
      <DaiSlide nhan={chu("Tính năng")} ten={ds.map((t) => t.tieuDe)} className="sm:grid-cols-3 sm:gap-4">
        {ds.map((t, i) => (
          <article key={t.id} data-aos="fade-up" data-aos-delay={(i % 3) * 80} className="w-[80%] sm:w-auto">
            <TheDoChu className="grid content-start gap-3 rounded-[0.4375rem] border border-line bg-white p-5 sm:rounded-2xl sm:p-6">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="absolute top-6 right-6 hidden size-5 -translate-x-1.5 fill-none stroke-brand stroke-2 opacity-0 transition duration-300 [stroke-linecap:round] [stroke-linejoin:round] group-hover/the:translate-x-0 group-hover/the:opacity-100 pointer-fine:block"
              >
                <path d={MUI_TEN} />
              </svg>
              <BieuTuong khoa={t.bieuTuong} />
              <h3 className="mt-1 text-[1.0625rem] transition-colors duration-500 ease-muot group-hover/the:text-brand sm:text-lg">
                {t.duongDan ? (
                  <Link href={t.duongDan} className="after:absolute after:inset-0 after:z-1">
                    {t.tieuDe}
                  </Link>
                ) : (
                  t.tieuDe
                )}
              </h3>
              <ChuThayLop
                truoc={<p className="text-sm text-txt sm:text-[0.9375rem]">{t.moTa}</p>}
                sau={
                  // "Xem giải pháp" nối liền cuối câu chi tiết, để lớp sau dài xấp xỉ mô tả và thẻ không thừa chỗ trống lúc đứng yên.
                  <p className="pt-2 text-sm text-ink sm:text-[0.9375rem] pointer-fine:pt-0">
                    {t.chiTiet ? <span className="hidden pointer-fine:inline">{t.chiTiet} </span> : null}
                    {t.duongDan ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex items-center gap-1 font-tieu-de text-sm font-semibold whitespace-nowrap text-brand",
                          // Web: vào sau câu chữ một nhịp, trượt từ trái sang; rời chuột thì tắt ngay cùng lớp chữ.
                          "transition-[opacity,translate] duration-150 motion-reduce:transition-none",
                          "pointer-fine:-translate-x-2 pointer-fine:opacity-0 pointer-fine:group-hover/the:translate-x-0 pointer-fine:group-hover/the:opacity-100",
                          "pointer-fine:group-hover/the:delay-300 pointer-fine:group-hover/the:duration-500 pointer-fine:group-hover/the:ease-muot",
                          "pointer-fine:group-focus-within/the:translate-x-0 pointer-fine:group-focus-within/the:opacity-100",
                        )}
                      >
                        {chu("Xem giải pháp")}
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
                          <path d={MUI_TEN} />
                        </svg>
                      </span>
                    ) : null}
                  </p>
                }
              />
            </TheDoChu>
          </article>
        ))}
      </DaiSlide>
    </Khoi>
  );
}
