import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dinhDangNgay } from "@kiosk-web/shared/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { Khoi } from "@/components/ui/Khoi";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata, URL_GOC } from "@/lib/seo";

/** ISR theo slug, làm mới 10 phút. */
export const revalidate = 600;
export const dynamicParams = true;

interface ThamSoTrang {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const ds = await duLieu.layDanhSachBaiViet();
  return ds.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: ThamSoTrang): Promise<Metadata> {
  const b = await duLieu.layBaiViet((await params).slug);
  if (!b) return taoMetadata({ tieuDe: "Không tìm thấy bài viết", moTa: "", duongDan: "/tin-tuc", khongIndex: true });
  return taoMetadata({ tieuDe: b.tieuDe, moTa: b.tomTat, duongDan: `/tin-tuc/${b.slug}`, anh: b.anh, kieu: "article" });
}

export default async function ChiTietBaiViet({ params }: ThamSoTrang) {
  const b = await duLieu.layBaiViet((await params).slug);
  if (!b) notFound();
  return (
    <Khoi>
      <article className="mx-auto max-w-3xl">
        <time dateTime={b.ngayDang} className="text-sm text-mute">{dinhDangNgay(b.ngayDang)}</time>
        <TieuDeTrang className="mt-2 text-3xl md:text-4xl lg:text-5xl">{b.tieuDe}</TieuDeTrang>
        <p className="mt-5 text-lg text-txt">{b.tomTat}</p>
        <div className="mt-8 grid gap-4 text-txt">
          {b.noiDung.map((doan) => (
            <p key={doan}>{doan}</p>
          ))}
        </div>
      </article>
      <JsonLd
        duLieu={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: b.tieuDe,
          description: b.tomTat,
          datePublished: b.ngayDang,
          author: { "@type": "Organization", name: b.tacGia },
          mainEntityOfPage: `${URL_GOC}/tin-tuc/${b.slug}`,
        }}
      />
    </Khoi>
  );
}
