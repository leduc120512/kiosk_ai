import Link from "next/link";
import type { BaiViet } from "@kiosk-web/shared/types";
import { cn } from "@/lib/cn";
import { BiaBai, LOP_THE_CO_BIA } from "./BiaBai";
import { DongMeta } from "./DongMeta";

/** Phần của bài viết cần để vẽ thẻ, không kèm nội dung cho nhẹ. */
export type TomTatBai = Omit<BaiViet, "noiDung">;

/** Thẻ bài viết. Mobile: một dòng, ảnh nhỏ bên trái (phát video thì ảnh mở rộng hết thẻ, chữ xuống dưới); desktop: ảnh bìa ở trên. */
export function TheBai({ b }: { b: TomTatBai }) {
  return (
    <article
      className={cn(
        "group bong-the relative grid grid-cols-[5.75rem_minmax(0,1fr)] content-start items-center gap-3.5 rounded-2xl border border-line bg-white p-3 transition-transform active:scale-[0.98] has-data-dang-phat:grid-cols-1 sm:grid-cols-1 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0",
        LOP_THE_CO_BIA,
      )}
    >
      <BiaBai b={b} nho sizes="(min-width: 40rem) 28vw, 6rem" className="aspect-square rounded-xl sm:aspect-16/10 sm:rounded-2xl" />
      <div className="grid gap-1 sm:gap-2.5">
        <DongMeta b={b} gon className="text-xs sm:text-[0.8125rem]" />
        <h3 className="line-clamp-3 text-[0.9375rem] leading-snug sm:line-clamp-none sm:text-lg">
          {/* Phủ link ra cả thẻ. */}
          <Link href={`/tin-tuc/${b.slug}`} className="transition-colors group-hover:text-brand after:absolute after:inset-0">
            {b.tieuDe}
          </Link>
        </h3>
        <p className="line-clamp-2 text-[0.8125rem] text-txt sm:text-[0.9375rem]">{b.tomTat}</p>
      </div>
    </article>
  );
}

/** Lưới thẻ bài viết. Desktop: nhiều nhất 3 cột, màn hẹp tự xuống 2. */
export const LOP_LUOI_BAI = "grid gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(max(18rem,30%),1fr))] sm:gap-x-6 sm:gap-y-10";
