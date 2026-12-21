import Link from "next/link";
import { Khoi } from "@/components/ui/Khoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { chu, chuNoi } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { BiaBai, LOP_THE_CO_BIA } from "./BiaBai";
import { DanhSachDongBai } from "./DongBai";
import { DongMeta } from "./DongMeta";
import type { TomTatBai } from "./TheBai";

const SO_BAI_BEN = 4;

/** Khối tin ở trang Giới thiệu: bài mới nhất lớn bên trái, các bài kế tiếp thành danh sách bên phải. */
export function KhoiTinTuc({ ds }: { ds: TomTatBai[] }) {
  const [moi, ...conLai] = ds;
  if (!moi) return null;
  return (
    <Khoi>
      <div className="mb-4 flex items-center justify-between gap-4 sm:mb-8">
        <h2 className="text-2xl leading-tight sm:text-3xl">
          {chuNoi("Tin tức **Kiosk AI**")}
        </h2>
        <NutLienKet href="/tin-tuc" kieu="vien" className="min-h-10 flex-none">
          {chu("Xem tất cả")}
        </NutLienKet>
      </div>
      {/* Đang phát video ở danh sách bên phải thì thẻ lớn giữ chiều cao của nó, không kéo dài theo. */}
      <div className="grid gap-3 has-data-dang-phat:items-start sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] sm:gap-6">
        <article className={cn("group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-lg shadow-ink/5", LOP_THE_CO_BIA)}>
          <BiaBai b={moi} sizes="(min-width: 40rem) 48vw, 100vw" className="h-44 sm:h-auto sm:min-h-72 sm:flex-1" />
          <div className="grid gap-2 p-5 sm:gap-3 sm:p-7">
            <DongMeta b={moi} />
            <h3 className="text-lg leading-snug sm:text-2xl">
              <Link href={`/tin-tuc/${moi.slug}`} className="transition-colors group-hover:text-brand after:absolute after:inset-0">
                {moi.tieuDe}
              </Link>
            </h3>
            <p className="line-clamp-2 text-sm text-txt sm:text-base">{moi.tomTat}</p>
          </div>
        </article>
        {conLai.length > 0 ? (
          <div className="rounded-2xl bg-white p-5 shadow-lg shadow-ink/5 sm:p-7">
            <DanhSachDongBai ds={conLai.slice(0, SO_BAI_BEN)} />
          </div>
        ) : null}
      </div>
    </Khoi>
  );
}
