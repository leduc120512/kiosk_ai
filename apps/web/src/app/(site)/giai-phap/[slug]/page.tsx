import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { Nhan } from "@/components/ui/Nhan";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { HaiDanhSach } from "@/features/solutions/HaiDanhSach";
import { HinhGiaiPhap, laKhungVideo } from "@/features/solutions/HinhGiaiPhap";
import { KhoiViDu } from "@/features/solutions/KhoiViDu";
import { LuoiGiaiPhap } from "@/features/solutions/LuoiGiaiPhap";
import { NutVideo } from "@/features/video/NutVideo";
import { chu } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { taoMetadata } from "@/lib/seo";

/** ISR theo slug: build sẵn các slug đã biết; slug mới (sau này có backend) dựng lần đầu khi có người vào. */
export const revalidate = 3600;
export const dynamicParams = true;

/** Ảnh nền khi giải pháp chưa có `anhNen` (vd giải pháp mới từ API). Chữ mô tả ảnh gọi chu() lúc dựng. */
const ANH_NEN_MAC_DINH = "/images/banner-giai-phap.webp";

interface ThamSoTrang {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const ds = await duLieu.layDanhSachGiaiPhap();
  return ds.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: ThamSoTrang): Promise<Metadata> {
  await napChung();
  const g = await duLieu.layGiaiPhap((await params).slug);
  if (!g) return taoMetadata({ tieuDe: chu("Không tìm thấy giải pháp"), moTa: "", duongDan: "/giai-phap", khongIndex: true });
  return taoMetadata({ tieuDe: g.tieuDe, moTa: g.moTaNgan, duongDan: `/giai-phap/${g.slug}`, anh: g.anh || undefined });
}

export default async function ChiTietGiaiPhap({ params }: ThamSoTrang) {
  await napChung();
  const { slug } = await params;
  const [g, ds] = await Promise.all([duLieu.layGiaiPhap(slug), duLieu.layDanhSachGiaiPhap()]);
  if (!g) notFound();
  const khac = ds.filter((k) => k.slug !== g.slug);
  return (
    <>
      {/* Banner ảnh nền riêng của từng giải pháp (anhNen), cùng kiểu banner tối của trang Giải pháp. Hình minh hoạ là thẻ trắng bên phải. */}
      <section className={LOP_BANNER}>
        <NoiDungBanner
          anh={g.anhNen || ANH_NEN_MAC_DINH}
          anhMobile={g.anhNen ? g.anhNenMobile || undefined : undefined}
          moTaAnh={g.anhNen ? (g.moTaAnhNen ?? "") : chu("Văn phòng tầng cao với dãy cửa kính lớn")}
          duongDan={[
            { nhan: chu("Giải pháp dịch vụ"), duongDan: "/giai-phap" },
            { nhan: g.ten, duongDan: `/giai-phap/${g.slug}` },
          ]}
          nhan={g.nhan ? <Nhan>{g.nhan}</Nhan> : null}
          tieuDe={g.tieuDe}
          lopTieuDe="text-[1.75rem] sm:text-[2.5rem]"
          moTa={g.gioiThieu}
          nut={
            <>
              <NutLienKet href="/#lien-he" kieu="trang" className="px-4 sm:px-5">
                {chu("Nhận tư vấn")}
              </NutLienKet>
              {g.video && !laKhungVideo(g) ? <NutVideo video={g.video} tai={g.slug} kieu="toi" /> : null}
              {/* Demo chạy được ở hero trang chủ là demo của trợ lý trong phần mềm. */}
              {g.slug === "tro-ly-ai-trong-phan-mem" ? (
                <NutLienKet href="/#demo-nganh" kieu="vien-toi" className="px-4 sm:px-5">
                  {chu("Xem bản demo")}
                </NutLienKet>
              ) : null}
            </>
          }
          ben={<HinhGiaiPhap g={g} className="border-transparent shadow-2xl shadow-ink/40" />}
        />
      </section>

      <Khoi>
        <div data-aos="fade-up" className="grid gap-8 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:gap-20">
          <div className="grid content-start gap-3.5">
            <h2 className="text-2xl leading-tight sm:text-3xl">{g.loiIch}</h2>
            {g.noiDung.map((doan) => (
              <p key={doan} className="leading-relaxed text-txt">
                {doan}
              </p>
            ))}
          </div>
          <HaiDanhSach g={g} />
        </div>
      </Khoi>

      <KhoiViDu ds={g.viDu} />

      {khac.length > 0 ? (
        <Khoi>
          <TieuDeKhoi tieuDe={chu("Giải pháp khác")} moTa={chu("Các giải pháp dùng chung được một nguồn dữ liệu, kết hợp với nhau khi cần.")} />
          <LuoiGiaiPhap ds={khac} toi="trang" className="sm:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]" />
        </Khoi>
      ) : null}

      <Khoi>
        <KhoiKeuGoi
          tieuDe={chu("Muốn chạy thử trên dữ liệu của bạn?")}
          moTa={chu("Để lại thông tin, chuyên viên sẽ gọi lại trong ngày làm việc, tư vấn miễn phí và đề xuất cách bắt đầu.")}
        >
          <NutLienKet href="/#lien-he" kieu="trang">
            {chu("Liên hệ tư vấn")}
          </NutLienKet>
          <NutLienKet href="/#goi" kieu="vien-toi">
            {chu("Xem gói giải pháp")}
          </NutLienKet>
        </KhoiKeuGoi>
      </Khoi>
    </>
  );
}
