import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Khoi } from "@/components/ui/Khoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/** ISR theo slug: build sẵn các slug đã biết; slug mới (sau này có backend) dựng lần đầu khi có người vào. */
export const revalidate = 86400;
export const dynamicParams = true;

interface ThamSoTrang {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const ds = await duLieu.layDanhSachGiaiPhap();
  return ds.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: ThamSoTrang): Promise<Metadata> {
  const g = await duLieu.layGiaiPhap((await params).slug);
  if (!g) return taoMetadata({ tieuDe: "Không tìm thấy giải pháp", moTa: "", duongDan: "/giai-phap", khongIndex: true });
  return taoMetadata({ tieuDe: g.tieuDe, moTa: g.moTaNgan, duongDan: `/giai-phap/${g.slug}`, anh: g.anh });
}

export default async function ChiTietGiaiPhap({ params }: ThamSoTrang) {
  const g = await duLieu.layGiaiPhap((await params).slug);
  if (!g) notFound();
  return (
    <Khoi>
      <p className="text-sm font-semibold text-brand">{g.nhan}</p>
      <TieuDeTrang className="mt-2">{g.tieuDe}</TieuDeTrang>
      <p className="mt-5 max-w-[65ch] text-lg text-txt">{g.moTaNgan}</p>
      {g.anh ? (
        <Image
          src={g.anh}
          alt={g.tieuDe}
          width={1200}
          height={675}
          sizes="(min-width: 48rem) 85rem, 100vw"
          className="mt-8 rounded-3xl"
          preload
        />
      ) : null}
      <div className="mt-8 grid max-w-[65ch] gap-4 text-txt">
        {g.noiDung.map((doan) => (
          <p key={doan}>{doan}</p>
        ))}
      </div>
      <NutLienKet href="/#lien-he" className="mt-10">Nhận tư vấn giải pháp này</NutLienKet>
    </Khoi>
  );
}
