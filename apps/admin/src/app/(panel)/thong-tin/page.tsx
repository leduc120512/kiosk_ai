import { mocSua } from "@/lib/moc-sua";
import Link from "@/components/common/Link";
import type { GiaTri } from "@/features/records/components/TruongDuLieu";
import { SuaBanGhi, type NhomTruong } from "@/features/records/components/SuaBanGhi";
import { MoTaTrang } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { THE } from "@/components/common/ui";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { DsPhongBan } from "@/features/settings/components/FormPhongBan";
import { cauHinhSite } from "@/features/records/queries";
import { coKhoaMaHoa, dsPhongBan } from "@/features/settings/queries";

export const metadata = { title: "Thông tin & SEO" };
export const dynamic = "force-dynamic";

const NHOM: NhomTruong[] = [
  { id: "ten", tab: "Tên & SEO", ten: "Tên, mô tả, địa chỉ web", mo: "Tên trên tab trình duyệt, Google, ảnh chia sẻ; địa chỉ dùng cho sitemap, link chia sẻ", khoa: ["ten", "tenDayDu", "urlGoc", "moTa"] },
  {
    id: "lien-he",
    tab: "Liên hệ",
    ten: "Liên hệ",
    mo: "Hiện ở chân trang, trang Liên hệ, nút gọi nổi",
    khoa: ["lienHe.tenPhapLy", "lienHe.maSoDoanhNghiep", "lienHe.hotline", "lienHe.email", "lienHe.zalo", "lienHe.messenger", "lienHe.diaChi", "lienHe.gioLamViec"],
  },
  { id: "mang-xa-hoi", tab: "Mạng xã hội", ten: "Mạng xã hội", mo: "Link đầy đủ https://...; để trống thì không hiện biểu tượng đó", khoa: ["lienHe.mangXaHoi"] },
  { id: "video", tab: "Video giới thiệu", ten: "Video giới thiệu chung", mo: "Đầu trang Giới thiệu và banner trang Giải pháp", khoa: ["videoGioiThieu"] },
];

export default async function ThongTin() {
  let du;
  try {
    du = await Promise.all([cauHinhSite(), dsPhongBan(), coKhoaMaHoa()]);
  } catch (e) {
    return <LoiKetNoi muc="Thông tin & SEO" chiTiet={loiCua(e)} />;
  }
  const [ch, pb, coKhoa] = du;

  const phongBan = (
    <div className="space-y-4">
      <div className={`${THE} px-5 py-4 text-sm text-ink-2`}>
        <p>Thành viên ở đây là người được chọn khi giao yêu cầu tư vấn và khi hẹn phỏng vấn. Phòng ban chỉ dùng nội bộ, không hiện trên web. Hệ thống chưa tự gửi thư, email khai trước để dùng sau.</p>
        {!coKhoa ? <p className="mt-2 rounded-lg bg-warn-nhat px-3 py-2 text-xs text-warn">Chưa lưu được mật khẩu gửi thư: người phụ trách kỹ thuật cần đặt khoá mã hoá (SMTP_KHOA) trên máy chủ trước.</p> : null}
      </div>
      <DsPhongBan
        coKhoa={coKhoa}
        ds={pb.map((p) => ({
          id: p._id,
          ten: p.ten,
          email: p.email,
          thanhVien: p.thanhVien,
          smtp: p.smtp ? { may: p.smtp.may, cong: p.smtp.cong, baoMat: p.smtp.baoMat, taiKhoan: p.smtp.taiKhoan } : null,
          coMatKhau: p.smtp?.coMatKhau ?? false,
          nen: mocSua(p.suaLuc),
        }))}
      />
    </div>
  );

  return (
    <>
      <DauTrang muc="Thông tin & SEO" tieuDe="Thông tin & SEO" />
      <ThanTrang>
        {ch ? (
          <>
            <MoTaTrang>
              Thông tin dùng chung cả web, chung bản nháp với{" "}
              <Link href="/menu" className="font-medium text-brand-chu hover:underline">
                Menu & Footer
              </Link>
              . SEO riêng từng trang sửa ở mục{" "}
              <Link href="/noi-dung" className="font-medium text-brand-chu hover:underline">
                Trang
              </Link>
              , phần “SEO của trang”.
            </MoTaTrang>
            <SuaBanGhi
              loai="cau-hinh"
              slug="site"
              giaTri={ch.giaTri as unknown as GiaTri}
              banNhap={ch.banNhap as unknown as GiaTri | null}
              nen={mocSua(ch.suaLuc)}
              nhom={NHOM}
              boCuc="tab"
              tabThem={[
                { id: "phong-ban", ten: "Phòng ban", so: pb.length, noiDung: phongBan },
              ]}
            />
          </>
        ) : (
          <p className="text-sm text-ink-3">Chưa có dữ liệu. Vào Bảng tin để nạp.</p>
        )}
      </ThanTrang>
    </>
  );
}
