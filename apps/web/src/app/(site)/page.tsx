import type { Metadata } from "next";
import { Khoi } from "@/components/ui/Khoi";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { KhoiLienHe } from "@/features/contact/KhoiLienHe";
import { KhoiBangGia } from "@/features/home/KhoiBangGia";
import { KhoiCacBuoc } from "@/features/home/KhoiCacBuoc";
import { KhoiCauHoi } from "@/features/home/KhoiCauHoi";
import { KhoiGiaiPhap } from "@/features/home/KhoiGiaiPhap";
import { KhoiHero } from "@/features/home/KhoiHero";
import { KhoiTinhNang } from "@/features/home/KhoiTinhNang";
import { chu, chuNoi } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { taoMetadata } from "@/lib/seo";

/** ISR: dựng sẵn HTML, làm mới mỗi 1 giờ (LAM_MOI.TRANG_CHU). */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  await napChung();
  return taoMetadata({
    tieuDe: chu("Trợ lý AI gắn vào phần mềm có sẵn"),
    moTa: chu("Kiosk AI đưa trợ lý AI vào website, phần mềm và quầy tự phục vụ: chỉ đúng nút cần bấm, đọc chứng từ, in phiếu số. Tư vấn miễn phí."),
    duongDan: "/",
  });
}

export default async function TrangChu() {
  const [d] = await Promise.all([duLieu.layTrangChu(), napChung()]);
  return (
    <>
      {/* Ngành nghề nằm trong hero: dải chọn ngành của demo. */}
      <KhoiHero nganhNghe={d.nganhNghe} />
      <KhoiTinhNang ds={d.tinhNang} />
      {/* Mobile cùng nền với khối ngay trên: bỏ đệm trên để không cộng dồn thành khoảng trống gấp đôi. */}
      {d.giaiPhapNoiBat.length > 0 ? (
        <Khoi id="demo" className="pt-0">
          <TieuDeKhoi
            tieuDe={chuNoi("Xem AI **làm việc** ra sao")}
            moTa={
              <>
                {chu("Ba ví dụ từ những bài toán khách hàng hay mang đến.")}
                <small className="mt-2 hidden text-sm text-mute sm:block">{chu("Hoạt cảnh minh hoạ, dữ liệu mẫu.")}</small>
              </>
            }
          />
          <KhoiGiaiPhap ds={d.giaiPhapNoiBat} />
        </Khoi>
      ) : null}
      <KhoiCacBuoc ds={d.buocTrienKhai} />
      <KhoiBangGia ds={d.goiDichVu} />
      <KhoiCauHoi ds={d.cauHoi} />
      <KhoiLienHe />
    </>
  );
}
