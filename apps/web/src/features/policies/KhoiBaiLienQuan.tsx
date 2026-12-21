import Link from "next/link";
import { DaiVuot } from "@/components/slider/DaiVuot";
import { LOP_RAY } from "@/components/slider/lop-ray";
import { NutLienKet } from "@/components/ui/NutBam";
import { BiaBai, LOP_THE_CO_BIA } from "@/features/news/BiaBai";
import { DongMeta } from "@/features/news/DongMeta";
import type { TomTatBai } from "@/features/news/TheBai";
import { chu, chuNoi } from "@/lib/chu";
import { cn } from "@/lib/cn";

/** Bài viết liên quan ở cuối trang chính sách. Mobile: dải vuốt, thẻ ảnh to; web: lưới 3 cột. */
export function KhoiBaiLienQuan({ ds }: { ds: TomTatBai[] }) {
  if (ds.length === 0) return null;
  return (
    <section className="bg-soft pb-12 sm:bg-white sm:py-20 print:hidden">
      <div className="khung">
        <div className="mb-4 flex items-center justify-between gap-4 sm:mb-8">
          <h2 className="text-2xl leading-tight sm:text-3xl">
            {chuNoi("Bài viết **liên quan**")}
          </h2>
          <NutLienKet href="/tin-tuc" kieu="vien" className="min-h-10 flex-none">
            {chu("Xem tất cả")}
          </NutLienKet>
        </div>
        <DaiVuot nhan={chu("Bài viết liên quan")} ten={ds.map((b) => b.tieuDe)}>
          <ul data-ray className={cn(LOP_RAY, "dai-truot sm:grid sm:grid-cols-3 sm:gap-6")}>
            {ds.map((b) => (
              <li key={b.slug} className="w-[76%] sm:w-auto">
                <article
                  className={cn(
                    "group bong-the relative grid h-full content-start overflow-hidden rounded-2xl border border-line bg-white transition-transform active:scale-[0.98] sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent",
                    LOP_THE_CO_BIA,
                  )}
                >
                  <BiaBai b={b} sizes="(min-width: 40rem) 28vw, 76vw" className="aspect-16/10 sm:rounded-2xl" />
                  <div className="grid gap-1.5 p-4 sm:gap-2.5 sm:px-0 sm:pt-3.5 sm:pb-0">
                    <DongMeta b={b} gon className="text-xs sm:text-[0.8125rem]" />
                    <h3 className="text-base leading-snug sm:text-lg">
                      <Link href={`/tin-tuc/${b.slug}`} className="transition-colors group-hover:text-brand after:absolute after:inset-0 after:z-1">
                        {b.tieuDe}
                      </Link>
                    </h3>
                    <p className="line-clamp-2 text-sm text-txt sm:text-[0.9375rem]">{b.tomTat}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </DaiVuot>
      </div>
    </section>
  );
}
