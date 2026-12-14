import Link from "next/link";
import { BieuTuong } from "@/components/ui/BieuTuong";
import { Khoi } from "@/components/ui/Khoi";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/** ISR 1 ngày (LAM_MOI.GIAI_PHAP). */
export const revalidate = 86400;

export const metadata = taoMetadata({
  tieuDe: "Giải pháp dịch vụ AI cho doanh nghiệp",
  moTa: "Trợ lý AI trong phần mềm, kiosk AI tự phục vụ, AI đọc chứng từ điền sẵn vào ERP. Chọn giải pháp phù hợp với hệ thống bạn đang có.",
  duongDan: "/giai-phap",
});

export default async function DanhSachGiaiPhap() {
  const ds = await duLieu.layDanhSachGiaiPhap();
  return (
    <Khoi>
      <TieuDeTrang>Giải pháp dịch vụ</TieuDeTrang>
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {ds.map((g) => (
          <li key={g.slug}>
            <Link href={`/giai-phap/${g.slug}`} className="grid h-full gap-3 rounded-2xl border border-line p-7 hover:shadow-lg">
              <BieuTuong khoa={g.bieuTuong} />
              <h2 className="text-xl">{g.tieuDe}</h2>
              <p className="text-txt">{g.moTaNgan}</p>
            </Link>
          </li>
        ))}
      </ul>
    </Khoi>
  );
}
