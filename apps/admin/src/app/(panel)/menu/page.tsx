import Link from "next/link";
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
    goiY: "Dùng nút lên, xuống để đổi thứ tự. Mục chưa làm thì bật “Chưa làm”: bấm vào chỉ hiện thông báo “đang phát triển”.",
  },
  {
    id: "chan-trang",
    tab: "Liên kết chân trang",
    ten: "Liên kết chân trang",
    mo: "Cột Chính sách ở chân trang (Kiosk có 7 trang chính sách, giữ đủ 7)",
    khoa: ["chinhSach"],
    donVi: "liên kết",
    goiY: "Đường dẫn trang chính sách là /slug của chính sách đó, vd /chinh-sach-bao-mat.",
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
      <ThanTrang rong="max-w-6xl">
        {ch ? (
          <>
            <MoTaTrang>
              Menu và chân trang dùng chung bản nháp với{" "}
              <Link href="/thong-tin" className="font-medium text-brand-chu hover:underline">
                Thông tin & SEO
              </Link>
              : xuất bản một lần là lên cả hai; cột liên hệ, mạng xã hội ở chân trang cũng lấy từ đó. Câu giới thiệu, chữ bản quyền ở chân trang sửa ở{" "}
              <Link href="/noi-dung/chung" className="font-medium text-brand-chu hover:underline">
                Trang › Trang web › Toàn web
              </Link>
              .
            </MoTaTrang>
            <SuaBanGhi loai="cau-hinh" slug="site" giaTri={ch.giaTri as unknown as GiaTri} banNhap={ch.banNhap as unknown as GiaTri | null} nhom={NHOM} nutXuatBan="Xuất bản" boCuc="tab" />
          </>
        ) : (
          <p className="text-sm text-ink-3">Chưa nạp dữ liệu. Vào Tổng quan để nạp.</p>
        )}
      </ThanTrang>
    </>
  );
}
