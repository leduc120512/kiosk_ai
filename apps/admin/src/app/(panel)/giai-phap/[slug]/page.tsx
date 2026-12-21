import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SuaBanGhi, type NhomTruong } from "@/features/records/components/SuaBanGhi";
import { TomTatBanGhi } from "@/features/records/components/TomTatBanGhi";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { NHAN_TIM, NHAN_XANH } from "@/components/common/ui";
import type { GiaTri } from "@/features/records/components/TruongDuLieu";
import { motGiaiPhap } from "@/features/records/queries";
import { thongTinWeb } from "@/features/dashboard/queries";
import { ngayGio } from "@/lib/dinh-dang";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const NHOM: NhomTruong[] = [
  { id: "gioi-thieu", tab: "Tên và giới thiệu", ten: "Tên và giới thiệu", mo: "Tên ở menu, ô chọn nhanh, thẻ giải pháp; câu giới thiệu", khoa: ["ten", "nhan", "tomTat", "bieuTuong", "loiIch", "gioiThieu"] },
  { id: "banner", tab: "Banner trang chi tiết", ten: "Banner trang chi tiết", mo: "Tiêu đề trang (H1), câu dẫn, ảnh nền", khoa: ["tieuDe", "moTaNgan", "anhNen", "anhNenMobile", "moTaAnhNen", "anhNho"] },
  { id: "noi-dung", tab: "Nội dung", ten: "Nội dung", mo: "Các đoạn giới thiệu chi tiết, mỗi dòng một đoạn", khoa: ["noiDung"], donVi: "đoạn" },
  { id: "phu-hop", tab: "Phù hợp với, nhận được", ten: "Phù hợp với, khách nhận được", mo: "Hai cột danh sách ở trang chi tiết", khoa: ["phuHop", "nhanDuoc"] },
  { id: "vi-du", tab: "Ví dụ thực tế", ten: "Ví dụ thực tế", mo: "Tình huống minh hoạ, không ghi tên đơn vị hay con số kết quả", khoa: ["viDu"], donVi: "ví dụ" },
  { id: "video", tab: "Video", ten: "Video", mo: "Nút “Xem video” ở trang chủ và trang chi tiết", khoa: ["video"] },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bg = await motGiaiPhap((await params).slug).catch(() => null);
  return { title: bg ? `${bg.giaTri.ten} · Giải pháp` : "Giải pháp" };
}

export default async function SuaGiaiPhap({ params }: Props) {
  const { slug } = await params;
  const [bg, web] = await Promise.all([motGiaiPhap(slug), thongTinWeb().catch(() => null)]);
  if (!bg) notFound();
  const duong = `/giai-phap/${slug}`;
  return (
    <>
      <DauTrang muc="Giải pháp" hrefMuc="/giai-phap" veLai="/giai-phap" tieuDe={(bg.banNhap ?? bg.giaTri).ten} dem={`bản ${bg.phienBan}`} />
      <ThanTrang>
        <SuaBanGhi
          key={slug}
          loai="giai-phap"
          slug={slug}
          giaTri={bg.giaTri as unknown as GiaTri}
          banNhap={bg.banNhap as unknown as GiaTri | null}
          nhom={NHOM}
          nutXuatBan="Xuất bản"
          boCuc="cot"
          tomTat={
            <TomTatBanGhi
              tieuDe="Thông tin giải pháp"
              xemTrenWeb={web ? `${web.urlWeb}${duong}` : undefined}
              dong={[
                { nhan: "Đường dẫn", giaTri: <span className="font-mono text-xs">{duong}</span> },
                { nhan: "Phiên bản", giaTri: <span className="tabular-nums">{bg.phienBan}</span> },
                { nhan: "Trạng thái", giaTri: bg.banNhap ? <span className={NHAN_TIM}>Có nháp</span> : <span className={NHAN_XANH}>Đã xuất bản</span> },
                ...(bg.xuatBanLuc ? [{ nhan: "Xuất bản lúc", giaTri: ngayGio(bg.xuatBanLuc) }] : []),
                ...(bg.xuatBanBoi ? [{ nhan: "Người xuất bản", giaTri: bg.xuatBanBoi }] : []),
                ...(bg.banNhap && bg.suaLuc ? [{ nhan: "Sửa nháp lúc", giaTri: `${ngayGio(bg.suaLuc)}${bg.suaBoi ? ` · ${bg.suaBoi}` : ""}` }] : []),
              ]}
            />
          }
        />
      </ThanTrang>
    </>
  );
}
