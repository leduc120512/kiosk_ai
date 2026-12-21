import Image from "next/image";
import Link from "next/link";
import type { GiaiPhap } from "@kiosk-ai/shared/types";
import { TheDoChu } from "@/components/motion/TheDoChu";
import { BieuTuong } from "@/components/ui/BieuTuong";
import { chu } from "@/lib/chu";

/** Desktop, trên banner trang Giải pháp: mỗi giải pháp một thẻ có ảnh, rê chuột thì nền xanh dâng lên (TheDoChu), bấm thì trượt xuống khối chi tiết. */
export function OGiaiPhap({ ds }: { ds: GiaiPhap[] }) {
  return (
    <div className="@container">
      <ul className="grid grid-cols-3 gap-4 @7xl:grid-cols-6">
        {ds.map((g) => (
          <li key={g.slug}>
            <Link href={`#${g.slug}`} prefetch={false} className="block h-full rounded-2xl">
              <TheDoChu className="flex flex-col rounded-2xl bg-white px-4.5 pb-4.5 text-ink">
                <div className="relative -mx-4.5 h-26 overflow-hidden rounded-t-2xl bg-line">
                  <Image src={g.anhNho} alt="" fill sizes="(min-width: 80rem) 14vw, 28vw" className="object-cover" />
                </div>
                <div className="relative -mt-6 mb-2.5 w-fit rounded-2xl ring-[0.25rem] ring-white">
                  <BieuTuong khoa={g.bieuTuong} />
                </div>
                <b className="leading-snug font-semibold text-balance">{g.ten}</b>
                <small className="mt-1.5 mb-3 block text-sm leading-normal text-pretty text-txt">{g.tomTat}</small>
                <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                  {chu("Tìm hiểu")}
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </span>
              </TheDoChu>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
