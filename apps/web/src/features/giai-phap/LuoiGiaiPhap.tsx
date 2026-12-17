import type { GiaiPhap } from "@kiosk-web/shared/types";
import { TheGon } from "@/components/ui/TheGon";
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
          <TheGon
            href={toi === "khoi" ? `#${g.slug}` : `/giai-phap/${g.slug}`}
            prefetch={toi === "khoi" ? false : undefined}
            bieuTuong={g.bieuTuong}
            ten={g.ten}
            moTa={g.tomTat}
          />
        </li>
      ))}
    </ul>
  );
}
