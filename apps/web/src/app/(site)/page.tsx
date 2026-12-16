import { Khoi } from "@/components/ui/Khoi";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { KhoiLienHe } from "@/features/lien-he/KhoiLienHe";
import { KhoiBangGia } from "@/features/trang-chu/KhoiBangGia";
import { KhoiCacBuoc } from "@/features/trang-chu/KhoiCacBuoc";
import { KhoiCauHoi } from "@/features/trang-chu/KhoiCauHoi";
import { KhoiGiaiPhap } from "@/features/trang-chu/KhoiGiaiPhap";
import { KhoiHero } from "@/features/trang-chu/KhoiHero";
import { KhoiTinhNang } from "@/features/trang-chu/KhoiTinhNang";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/** ISR: dựng sẵn HTML, làm mới mỗi 1 giờ (LAM_MOI.TRANG_CHU). */
export const revalidate = 3600;

export const metadata = taoMetadata({
  tieuDe: "Trợ lý AI gắn vào phần mềm có sẵn",
  moTa: "Kiosk AI đưa trợ lý AI vào website, phần mềm và quầy tự phục vụ: chỉ đúng nút cần bấm, đọc chứng từ, in phiếu số. Tư vấn miễn phí.",
  duongDan: "/",
});

export default async function TrangChu() {
  const d = await duLieu.layTrangChu();
  return (
    <>
      {/* Ngành nghề nằm trong hero: dải chọn ngành của demo. */}
      <KhoiHero nganhNghe={d.nganhNghe} />
      <KhoiTinhNang ds={d.tinhNang} />
      {/* Mobile cùng nền với khối ngay trên: bỏ đệm trên để không cộng dồn thành khoảng trống gấp đôi. */}
      <Khoi id="demo" className="pt-0">
        <TieuDeKhoi
          tieuDe={<>Xem AI <span className="text-brand">làm việc</span> ra sao</>}
          moTa={
            <>
              Ba ví dụ từ những bài toán khách hàng hay mang đến.
              <small className="mt-2 hidden text-sm text-mute sm:block">Hoạt cảnh minh hoạ, dữ liệu mẫu.</small>
            </>
          }
        />
        <KhoiGiaiPhap ds={d.giaiPhapNoiBat} />
      </Khoi>
      <KhoiCacBuoc ds={d.buocTrienKhai} />
      <KhoiBangGia ds={d.goiDichVu} />
      <KhoiCauHoi ds={d.cauHoi} />
      <KhoiLienHe />
    </>
  );
}
