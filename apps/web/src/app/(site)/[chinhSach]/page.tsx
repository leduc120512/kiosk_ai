import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { conChoChot, layLienHe } from "@kiosk-ai/shared/utils";
import { mucCoNoiDung } from "@/features/policies/bo-trong";
import { dienLienHe } from "@/features/policies/dien-lien-he";
import { DauChinhSach } from "@/features/policies/DauChinhSach";
import { idMuc } from "@/features/policies/id-muc";
import { KhoiBaiLienQuan } from "@/features/policies/KhoiBaiLienQuan";
import { KhoiNoiDung } from "@/features/policies/blocks/KhoiNoiDung";
import { KhungMucLuc } from "@/features/policies/KhungMucLuc";
import { KhoiLienHe } from "@/features/contact/KhoiLienHe";
import { chu } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { taoMetadata } from "@/lib/seo";

/**
 * Các trang chính sách, điều khoản ở footer, mỗi chính sách một đường dẫn ngay dưới gốc (vd /dieu-khoan-dich-vu).
 * ISR 1 giờ (LAM_MOI.CHINH_SACH). dynamicParams = false: đoạn [chinhSach] nằm ở gốc nên mọi đường dẫn lạ đều rơi vào đây,
 * chỉ nhận slug có trong dữ liệu, còn lại ra 404 luôn, không dựng trang.
 */
export const revalidate = 3600;
export const dynamicParams = false;

interface ThamSoTrang {
  params: Promise<{ chinhSach: string }>;
}

export async function generateStaticParams() {
  const ds = await duLieu.layDanhSachChinhSach();
  return ds.map((t) => ({ chinhSach: t.slug }));
}

export async function generateMetadata({ params }: ThamSoTrang): Promise<Metadata> {
  await napChung();
  const t = await duLieu.layChinhSach((await params).chinhSach);
  if (!t) return taoMetadata({ tieuDe: chu("Không tìm thấy trang"), moTa: "", duongDan: "/", khongIndex: true });
  return taoMetadata({ ...t.seo, duongDan: `/${t.slug}`, khongIndex: conChoChot(t) });
}

export default async function TrangChinhSach({ params }: ThamSoTrang) {
  await napChung();
  const { chinhSach } = await params;
  const [goc, dsBai] = await Promise.all([duLieu.layChinhSach(chinhSach), duLieu.layDanhSachBaiViet()]);
  if (!goc) notFound();
  const t = dienLienHe(goc, layLienHe());
  const bai = t.baiLienQuan.flatMap((slug) => dsBai.find((b) => b.slug === slug) ?? []);
  const dsMuc = mucCoNoiDung(t.muc);
  return (
    // Cả trang dùng Google Sans. `trang-chinh-sach`: kiểu bản in ở globals.css.
    <div className="trang-chinh-sach bg-white font-tieu-de">
      <DauChinhSach t={t} />
      {dsMuc.length > 0 ? (
        <KhungMucLuc ds={dsMuc.map((m) => m.ten)}>
          <article className="grid grid-cols-1 gap-10 leading-relaxed text-txt sm:gap-15 sm:text-lg print:gap-7">
            {dsMuc.map((m, i) => (
              // scroll-mt: chừa chỗ cho thanh mục lục (mobile) khi mở link có sẵn #muc-n.
              <section key={m.ten} id={idMuc(i)} className="scroll-mt-18 sm:scroll-mt-5">
                <h2 className="text-[1.375rem] leading-tight text-balance text-ink sm:text-[1.75rem]">
                  {i + 1}. {m.ten}
                </h2>
                <div className="mt-3.5 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-5.5">
                  {m.khoi.map((b, j) => (
                    <KhoiNoiDung key={j} b={b} />
                  ))}
                </div>
              </section>
            ))}
          </article>
        </KhungMucLuc>
      ) : null}
      <div className="bg-soft print:hidden">
        <KhoiLienHe />
      </div>
      <KhoiBaiLienQuan ds={bai} />
    </div>
  );
}
