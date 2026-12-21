import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demChoChot } from "@kiosk-ai/shared/utils";
import { SuaBanGhi, type NhomTruong } from "@/features/records/components/SuaBanGhi";
import { TomTatBanGhi } from "@/features/records/components/TomTatBanGhi";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { NHAN_TIM, NHAN_VANG, NHAN_XANH } from "@/components/common/ui";
import type { GiaTri } from "@/features/records/components/TruongDuLieu";
import { motChinhSach } from "@/features/records/queries";
import { thongTinWeb } from "@/features/dashboard/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { TEN_KIEU_KHOI } from "@/features/records/nhan-khoa";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bg = await motChinhSach((await params).slug).catch(() => null);
  return { title: bg ? `${bg.giaTri.ten} · Chính sách` : "Chính sách" };
}

export default async function SuaChinhSach({ params }: Props) {
  const { slug } = await params;
  const [bg, web] = await Promise.all([motChinhSach(slug), thongTinWeb().catch(() => null)]);
  if (!bg) notFound();
  const c = bg.banNhap ?? bg.giaTri;
  const n = demChoChot(c);
  const nhom: NhomTruong[] = [
    { id: "dau-trang", tab: "Đầu trang và SEO", ten: "Đầu trang", mo: "Tiêu đề (H1), câu dẫn, ảnh banner, ngày áp dụng, SEO", khoa: ["ten", "chuNoi", "moTa", "anh", "moTaAnh", "apDungTu", "capNhat", "seo"] },
    { id: "y-chinh", tab: "Ba ý chính", ten: "Ba ý chính", mo: "Ba thẻ nổi trên mép banner", khoa: ["yChinh"], donVi: "ý" },
    ...c.muc.map((m, i) => ({
      id: `muc-${i + 1}`,
      tab: `${i + 1}. ${m.ten}`,
      ten: `${i + 1}. ${m.ten}`,
      mo: `${m.khoi.length} khối: ${m.khoi.map((k) => TEN_KIEU_KHOI[k.kieu] ?? k.kieu).join(", ")}`,
      khoa: [`muc.${i}`],
    })),
    { id: "bai-lien-quan", tab: "Bài liên quan", ten: "Bài liên quan", mo: "Slug bài viết hiện ở cuối trang", khoa: ["baiLienQuan"], donVi: "bài" },
  ];
  return (
    <>
      <DauTrang muc="Chính sách" hrefMuc="/chinh-sach" veLai="/chinh-sach" tieuDe={c.ten} dem={`bản ${bg.phienBan}`} />
      <ThanTrang>
        <SuaBanGhi
          key={slug}
          loai="chinh-sach"
          slug={slug}
          giaTri={bg.giaTri as unknown as GiaTri}
          banNhap={bg.banNhap as unknown as GiaTri | null}
          nhom={nhom}
          nutXuatBan={`Xuất bản bản ${bg.phienBan + 1}`}
          boCuc="cot"
          tomTat={
            <TomTatBanGhi
              tieuDe="Thông tin chính sách"
              xemTrenWeb={web ? `${web.urlWeb}/${slug}` : undefined}
              dong={[
                { nhan: "Đường dẫn", giaTri: <span className="font-mono text-xs">/{slug}</span> },
                { nhan: "Phiên bản", giaTri: <span className="tabular-nums">{bg.phienBan}</span> },
                { nhan: "Trạng thái", giaTri: bg.banNhap ? <span className={NHAN_TIM}>Có nháp</span> : <span className={NHAN_XANH}>Đã xuất bản</span> },
                { nhan: "Cập nhật", giaTri: c.capNhat },
                ...(bg.xuatBanLuc ? [{ nhan: "Xuất bản lúc", giaTri: ngayGio(bg.xuatBanLuc) }] : []),
                ...(bg.xuatBanBoi ? [{ nhan: "Người xuất bản", giaTri: bg.xuatBanBoi }] : []),
                { nhan: "Chờ chốt", giaTri: n ? <span className={NHAN_VANG}>{n} chỗ</span> : <span className={NHAN_XANH}>Không còn</span> },
              ]}
              them={
                n ? (
                  <p className="mx-5 mb-4 rounded-lg bg-warn-nhat px-3 py-2 text-xs leading-relaxed text-warn">
                    Còn <b>{n}</b> chỗ chờ chốt (ô có nhãn “chờ chốt”). Viết link sang chính sách khác: <code>{"{slug|chữ hiện ra}"}</code>.
                  </p>
                ) : null
              }
            />
          }
        />
      </ThanTrang>
    </>
  );
}
