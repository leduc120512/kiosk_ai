import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { conChoChot } from "@kiosk-web/shared/utils";
import { DauChinhSach } from "@/features/chinh-sach/DauChinhSach";
import { idMuc } from "@/features/chinh-sach/id-muc";
import { KhoiBaiLienQuan } from "@/features/chinh-sach/KhoiBaiLienQuan";
import { KhoiNoiDung } from "@/features/chinh-sach/khoi/KhoiNoiDung";
import { KhungMucLuc } from "@/features/chinh-sach/KhungMucLuc";
import { KhoiLienHe } from "@/features/lien-he/KhoiLienHe";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/**
 * Các trang chính sách, điều khoản ở footer, mỗi chính sách một đường dẫn ngay dưới gốc (vd /dieu-khoan-dich-vu).
 * ISR 1 ngày (LAM_MOI.CHINH_SACH). dynamicParams = false: đoạn [chinhSach] nằm ở gốc nên mọi đường dẫn lạ đều rơi vào đây,
 * chỉ nhận slug có trong dữ liệu, còn lại ra 404 luôn, không dựng trang.
 */
export const revalidate = 86400;
export const dynamicParams = false;

interface ThamSoTrang {
  params: Promise<{ chinhSach: string }>;
}

export async function generateStaticParams() {
  const ds = await duLieu.layDanhSachChinhSach();
  return ds.map((t) => ({ chinhSach: t.slug }));
}

export async function generateMetadata({ params }: ThamSoTrang): Promise<Metadata> {
  const t = await duLieu.layChinhSach((await params).chinhSach);
  if (!t) return taoMetadata({ tieuDe: "Không tìm thấy trang", moTa: "", duongDan: "/", khongIndex: true });
  return taoMetadata({ ...t.seo, duongDan: `/${t.slug}`, khongIndex: conChoChot(t) });
}

export default async function TrangChinhSach({ params }: ThamSoTrang) {
  const { chinhSach } = await params;
  const [t, dsBai] = await Promise.all([duLieu.layChinhSach(chinhSach), duLieu.layDanhSachBaiViet()]);
  if (!t) notFound();
  const bai = t.baiLienQuan.flatMap((slug) => dsBai.find((b) => b.slug === slug) ?? []);
  return (
    // Cả trang dùng Google Sans. `trang-chinh-sach`: kiểu bản in ở globals.css.
    <div className="trang-chinh-sach bg-white font-tieu-de">
      <DauChinhSach t={t} />
      <KhungMucLuc ds={t.muc.map((m) => m.ten)}>
        <article className="grid grid-cols-1 gap-10 leading-relaxed text-txt sm:gap-15 sm:text-lg print:gap-7">
          {t.muc.map((m, i) => (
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
      <div className="bg-soft print:hidden">
        <KhoiLienHe />
      </div>
      <KhoiBaiLienQuan ds={bai} />
    </div>
  );
}
