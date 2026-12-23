import type { GiaiPhap } from "@kiosk-ai/shared/types";
import { NutLienKet } from "@/components/ui/NutBam";
import { Nhan } from "@/components/ui/Nhan";
import { NutVideo } from "@/features/video/NutVideo";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { HaiDanhSach } from "./HaiDanhSach";
import { HinhGiaiPhap, laKhungVideo } from "./HinhGiaiPhap";

/**
 * Một giải pháp ở trang danh sách (desktop): chữ một bên, hình một bên.
 * `daoBen` đưa chữ sang phải; page truyền theo thứ tự chẵn lẻ vì mỗi giải pháp là một section riêng.
 */
export function MucGiaiPhap({ g, daoBen = false }: { g: GiaiPhap; daoBen?: boolean }) {
  return (
    <article className="grid items-center gap-x-18 sm:grid-cols-2">
      <div data-aos="fade-up" className={cn("grid content-start gap-4", daoBen && "order-2")}>
        <Nhan>{g.ten}</Nhan>
        <h2 className="text-2xl leading-tight sm:text-[1.75rem]">{g.loiIch}</h2>
        <p className="leading-relaxed text-txt">{g.gioiThieu}</p>
        <HaiDanhSach g={g} className="border-t border-line pt-5" />
        <div className="mt-2 flex flex-wrap gap-2.5">
          <NutLienKet href="/#lien-he">{chu("Nhận tư vấn")}</NutLienKet>
          <NutLienKet href={`/giai-phap/${g.slug}`} kieu="vien">
            {chu("Xem chi tiết")}
          </NutLienKet>
          {g.video && !laKhungVideo(g) ? <NutVideo video={g.video} tai={g.slug} kieu="nho" className="min-h-11 pr-4 pl-2 font-tieu-de" /> : null}
        </div>
      </div>
      <HinhGiaiPhap g={g} />
    </article>
  );
}
