import Link from "next/link";
import { dinhDangNgay } from "@kiosk-web/shared/utils";
import { Khoi } from "@/components/ui/Khoi";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/** ISR 10 phút (LAM_MOI.TIN_TUC): bài mới lên trang mà không phải build lại. */
export const revalidate = 600;

export const metadata = taoMetadata({
  tieuDe: "Tin tức",
  moTa: "Tin tức, bài viết về trợ lý AI, kiosk tự phục vụ và AI đọc chứng từ cho doanh nghiệp Việt Nam.",
  duongDan: "/tin-tuc",
});

export default async function DanhSachTinTuc() {
  const ds = await duLieu.layDanhSachBaiViet();
  return (
    <Khoi>
      <TieuDeTrang>Tin tức</TieuDeTrang>
      <ul className="mt-10 grid gap-5 md:grid-cols-2">
        {ds.map((b) => (
          <li key={b.slug}>
            <article className="grid gap-2 rounded-2xl border border-line p-7">
              <time dateTime={b.ngayDang} className="text-sm text-mute">{dinhDangNgay(b.ngayDang)}</time>
              <h2 className="text-xl">
                <Link href={`/tin-tuc/${b.slug}`} className="hover:text-brand">{b.tieuDe}</Link>
              </h2>
              <p className="text-txt">{b.tomTat}</p>
            </article>
          </li>
        ))}
      </ul>
    </Khoi>
  );
}
