import Link from "next/link";
import type { GiaiPhap } from "@kiosk-web/shared/types";
import { BieuTuong } from "@/components/ui/BieuTuong";
import { cn } from "@/lib/cn";

interface LuoiGiaiPhapProps {
  ds: GiaiPhap[];
  /** "khoi": link trượt xuống khối cùng trang (#slug); "trang": link sang trang chi tiết. */
  toi: "khoi" | "trang";
  className?: string;
}

/** Danh sách giải pháp. Mobile: mỗi giải pháp một dòng gọn có mũi tên; desktop: lưới ô, 3 ô mỗi hàng. */
export function LuoiGiaiPhap({ ds, toi, className }: LuoiGiaiPhapProps) {
  return (
    <ul className={cn("grid w-full gap-2.5 text-left sm:grid-cols-3 sm:gap-3.5", className)}>
      {ds.map((g) => (
        <li key={g.slug}>
          <Link
            href={toi === "khoi" ? `#${g.slug}` : `/giai-phap/${g.slug}`}
            prefetch={false}
            className="bong-the flex h-full items-center gap-3.5 rounded-2xl border border-line bg-white p-3.5 transition duration-300 active:scale-[0.98] hover:-translate-y-0.5 hover:border-brand-vien hover:shadow-xl hover:shadow-brand/10 sm:items-start sm:p-5"
          >
            <BieuTuong khoa={g.bieuTuong} />
            <span className="min-w-0 flex-1">
              <b className="block leading-snug font-semibold">{g.ten}</b>
              <small className="mt-0.5 line-clamp-2 block text-[0.8125rem] leading-normal text-pretty text-txt sm:mt-1 sm:line-clamp-none sm:text-sm">{g.tomTat}</small>
            </span>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 flex-none fill-none stroke-mute stroke-2 [stroke-linecap:round] [stroke-linejoin:round] sm:hidden">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}
