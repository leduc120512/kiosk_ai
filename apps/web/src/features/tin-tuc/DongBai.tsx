import Link from "next/link";
import { dinhDangNgay } from "@kiosk-web/shared/utils";
import { cn } from "@/lib/cn";
import { BiaBai, LOP_THE_CO_BIA } from "./BiaBai";
import type { TomTatBai } from "./TheBai";

/** Danh sách bài gọn: ảnh nhỏ, tiêu đề, ngày đăng. Dùng ở cột bên trang bài viết và khối tin ở trang Giới thiệu.
 * Phát video thì ảnh mở rộng hết dòng, chữ xuống dưới. */
export function DanhSachDongBai({ ds }: { ds: TomTatBai[] }) {
  return (
    <ul className="grid divide-y divide-line">
      {ds.map((b) => (
        <li
          key={b.slug}
          className={cn("group relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3.5 py-3.5 first:pt-0 last:pb-0 has-data-dang-phat:grid-cols-1", LOP_THE_CO_BIA)}
        >
          <BiaBai b={b} nho sizes="6rem" className="aspect-4/3 rounded-xl has-data-dang-phat:box-content has-data-dang-phat:aspect-video has-data-dang-phat:pt-11" />
          <div className="grid gap-1">
            <h3 className="line-clamp-2 text-[0.9375rem] leading-snug font-medium">
              <Link href={`/tin-tuc/${b.slug}`} className="transition-colors group-hover:text-brand after:absolute after:inset-0">
                {b.tieuDe}
              </Link>
            </h3>
            <p className="truncate text-[0.8125rem] text-mute">
              <time dateTime={b.ngayDang}>{dinhDangNgay(b.ngayDang)}</time>, {b.chuDe}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
