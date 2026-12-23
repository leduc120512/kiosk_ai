import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { baiLienQuan } from "@kiosk-ai/shared/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { DuongDan } from "@/components/ui/DuongDan";
import { Khoi } from "@/components/ui/Khoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { BiaBai } from "@/features/news/BiaBai";
import { CotTinTuc } from "@/features/news/CotTinTuc";
import { DemLuotXem } from "@/features/news/DemLuotXem";
import { DongMeta } from "@/features/news/DongMeta";
import { TheViTri } from "@/features/careers/TheViTri";
import { NutVideo } from "@/features/video/NutVideo";
import { OPhat } from "@/features/video/OPhat";
import { chu, chuNoi } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { taoMetadata, urlGoc } from "@/lib/seo";

/** ISR theo slug, làm mới 10 phút. */
export const revalidate = 600;
export const dynamicParams = true;

const SO_BAI_LIEN_QUAN = 5;
const SO_VI_TRI = 3;

interface ThamSoTrang {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const ds = await duLieu.layDanhSachBaiViet();
  return ds.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: ThamSoTrang): Promise<Metadata> {
  await napChung();
  const b = await duLieu.layBaiViet((await params).slug);
  if (!b) return taoMetadata({ tieuDe: chu("Không tìm thấy bài viết"), moTa: "", duongDan: "/tin-tuc", khongIndex: true });
  return taoMetadata({ tieuDe: b.tieuDe, moTa: b.tomTat, duongDan: `/tin-tuc/${b.slug}`, anh: b.anh, kieu: "article", khongIndex: b.khongIndex });
}

export default async function ChiTietBaiViet({ params }: ThamSoTrang) {
  await napChung();
  const { slug } = await params;
  const [b, ds, viTri] = await Promise.all([duLieu.layBaiViet(slug), duLieu.layDanhSachBaiViet(), duLieu.layViTriTuyenDung()]);
  if (!b) notFound();

  return (
    <>
      <DemLuotXem slug={b.slug} />
      <Khoi className="pt-5 sm:pt-12">
        <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(17rem,25rem)] sm:gap-6">
          <article className="rounded-2xl bg-white p-5 shadow-lg shadow-ink/5 sm:px-10 sm:py-12">
            <div className="mx-auto grid max-w-4xl gap-3.5 sm:gap-5">
              <DuongDan
                ds={[
                  { nhan: chu("Tin tức"), duongDan: "/tin-tuc" },
                  { nhan: b.tieuDe, duongDan: `/tin-tuc/${b.slug}` },
                ]}
              />
              <DongMeta b={b} />
              <TieuDeTrang className="text-2xl sm:text-3xl">{b.tieuDe}</TieuDeTrang>
              <p className="text-[1.0625rem] leading-relaxed text-txt">{b.tomTat}</p>
              <div className="relative my-2 overflow-hidden rounded-3xl">
                <BiaBai b={b} anNutVideo preload sizes="(min-width: 40rem) 56rem, 100vw" className="aspect-video" />
                {b.video ? (
                  <>
                    <NutVideo video={b.video} tai={b.slug} kieu="phu" />
                    <OPhat ten={b.slug} />
                  </>
                ) : null}
              </div>
              <div className="grid gap-4 leading-relaxed text-txt sm:text-[1.0625rem]">
                {b.noiDung.map((doan) => (
                  <p key={doan}>{doan}</p>
                ))}
              </div>
            </div>
          </article>
          <CotTinTuc ds={baiLienQuan(ds, b, SO_BAI_LIEN_QUAN)} tatCa={ds} chuDe={b.chuDe} />
        </div>

        {viTri.length > 0 ? (
          <section className="mt-10 sm:mt-18">
            <div className="mb-4 flex items-center justify-between gap-4 sm:mb-7">
              <h2 className="text-xl sm:text-2xl">
                {chuNoi("Kiosk AI **đang tuyển**")}
              </h2>
              <NutLienKet href="/tuyen-dung" kieu="vien" className="min-h-10 flex-none">
                {chu("Xem tất cả")}
              </NutLienKet>
            </div>
            <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] sm:gap-6">
              {viTri.slice(0, SO_VI_TRI).map((v) => (
                <li key={v.id}>
                  <TheViTri v={v} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Khoi>
      <JsonLd
        duLieu={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: b.tieuDe,
          description: b.tomTat,
          datePublished: b.ngayDang,
          ...(b.anh ? { image: `${urlGoc()}${b.anh}` } : {}),
          author: { "@type": "Organization", name: b.tacGia },
          mainEntityOfPage: `${urlGoc()}/tin-tuc/${b.slug}`,
        }}
      />
    </>
  );
}
