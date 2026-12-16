import Image from "next/image";
import type { KhoaBieuTuong } from "@kiosk-web/shared/types";
import { TheDoChu } from "@/components/motion/TheDoChu";
import { DaiSlide } from "@/components/slider/DaiSlide";
import { cn } from "@/lib/cn";
import { BieuTuong } from "./BieuTuong";

export interface NoiDungThe {
  bieuTuong: KhoaBieuTuong;
  tieuDe: string;
  moTa: string;
  /** Ảnh minh hoạ .webp phủ mép trên thẻ, thay chỗ biểu tượng. */
  anh?: string;
}

/** Thẻ biểu tượng (hoặc ảnh), tiêu đề (h3), mô tả. Rê chuột vào thì nền xanh dâng lên, thẻ nhích lên (TheDoChu), như thẻ tính năng ở trang chủ. */
function TheThongTin({ bieuTuong, tieuDe, moTa, anh }: NoiDungThe) {
  return (
    <TheDoChu className="grid content-start gap-2 rounded-2xl border border-line bg-white p-5 sm:gap-2.5 sm:p-7">
      {anh ? (
        <div className="relative -mx-5 -mt-5 mb-2 h-40 overflow-hidden rounded-t-2xl bg-line sm:-mx-7 sm:-mt-7 sm:h-44">
          <Image src={anh} alt="" fill sizes="(min-width: 40rem) 22vw, 80vw" className="object-cover" />
        </div>
      ) : (
        <BieuTuong khoa={bieuTuong} />
      )}
      <h3 className="mt-1.5 text-[1.0625rem] sm:text-lg">{tieuDe}</h3>
      <p className="relative text-sm text-pretty text-txt sm:text-[0.9375rem]">{moTa}</p>
    </TheDoChu>
  );
}

interface LuoiTheProps {
  ds: NoiDungThe[];
  /** Tên dải thẻ cho trình đọc màn hình. */
  nhan: string;
  /** Lưới ở giao diện web. Mặc định 4 cột, khung hẹp thì 2 x 2. */
  className?: string;
}

/** Nhiều thẻ thông tin: mobile là dải slide tự chuyển, hé mép thẻ kế (giống trang chủ); web là lưới. */
export function LuoiThe({ ds, nhan, className = "sm:grid-cols-2 @4xl:grid-cols-4" }: LuoiTheProps) {
  return (
    <div className="@container min-w-0">
      <DaiSlide nhan={nhan} ten={ds.map((t) => t.tieuDe)} className={cn("sm:gap-4.5", className)}>
        {ds.map((t, i) => (
          <article key={t.tieuDe} data-aos="fade-up" data-aos-delay={(i % 4) * 80} className="w-[80%] sm:w-auto">
            <TheThongTin {...t} />
          </article>
        ))}
      </DaiSlide>
    </div>
  );
}
