import { mocSua } from "@/lib/moc-sua";
import Link from "@/components/common/Link";
import type { GiaTri } from "@/features/records/components/TruongDuLieu";
import { SuaBanGhi, type NhomTruong } from "@/features/records/components/SuaBanGhi";
import { MoTaTrang } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { cauHinhSite } from "@/features/records/queries";

export const metadata = { title: "Menu & Footer" };
export const dynamic = "force-dynamic";

const NHOM: NhomTruong[] = [
  {
    id: "menu-chinh",
    tab: "Menu chính",
    ten: "Menu chính",
    mo: "Thanh trên cùng mọi trang, tối đa 8 mục",
    khoa: ["menuChinh"],
    donVi: "mục",
    goiY: "Dùng nút lên, xuống để đổi thứ tự. Mục chưa có trang thì bật “Đang phát triển”: khách bấm vào chỉ thấy thông báo, không chuyển trang.",
  },
  {
    id: "chan-trang",
    tab: "Liên kết chân trang",
    ten: "Liên kết chân trang",
    mo: "Cột Chính sách ở chân trang, nên giữ đủ 7 trang chính sách",
    khoa: ["chinhSach"],
    donVi: "liên kết",
    goiY: "Đường dẫn bắt đầu bằng dấu gạch chéo, vd /chinh-sach-bao-mat.",
  },
];

export default async function Menu() {
  let ch;
  try {
    ch = await cauHinhSite();
  } catch (e) {
    return <LoiKetNoi muc="Menu & Footer" chiTiet={loiCua(e)} />;
  }
  return (
    <>
      <DauTrang muc="Menu & Footer" tieuDe="Menu & Footer" />
      <ThanTrang>
        {ch ? (
          <>
            <MoTaTrang>
              Chung bản nháp với{" "}
              <Link href="/thong-tin" className="font-medium text-brand-chu hover:underline">
                Thông tin & SEO
              </Link>
              : xuất bản một lần là lên cả hai. Câu giới thiệu, chữ bản quyền ở chân trang sửa ở{" "}
              <Link href="/noi-dung/chung" className="font-medium text-brand-chu hover:underline">
                Trang › Toàn web
              </Link>
              .
            </MoTaTrang>
            <SuaBanGhi loai="cau-hinh" slug="site" giaTri={ch.giaTri as unknown as GiaTri} banNhap={ch.banNhap as unknown as GiaTri | null} nen={mocSua(ch.suaLuc)} nhom={NHOM} boCuc="tab" />
          </>
        ) : (
          <p className="text-sm text-ink-3">Chưa có dữ liệu. Vào Bảng tin để nạp.</p>
        )}
      </ThanTrang>
    </>
  );
}
