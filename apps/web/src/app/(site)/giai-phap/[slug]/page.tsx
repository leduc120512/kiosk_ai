import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { Nhan } from "@/components/ui/Nhan";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { HaiDanhSach } from "@/features/giai-phap/HaiDanhSach";
import { HinhGiaiPhap } from "@/features/giai-phap/HinhGiaiPhap";
import { KhoiViDu } from "@/features/giai-phap/KhoiViDu";
import { LuoiGiaiPhap } from "@/features/giai-phap/LuoiGiaiPhap";
import { NutVideo } from "@/features/video/NutVideo";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/** ISR theo slug: build sẵn các slug đã biết; slug mới (sau này có backend) dựng lần đầu khi có người vào. */
export const revalidate = 86400;
export const dynamicParams = true;

/** Ảnh nền khi giải pháp chưa có `anhNen` (vd giải pháp mới từ API). */
const ANH_NEN_MAC_DINH = { anh: "/images/banner-giai-phap.webp", moTa: "Văn phòng tầng cao với dãy cửa kính lớn" };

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
  const { slug } = await params;
  const [g, ds] = await Promise.all([duLieu.layGiaiPhap(slug), duLieu.layDanhSachGiaiPhap()]);
  if (!g) notFound();
  return (
    <>
      {/* Banner ảnh nền riêng của từng giải pháp (anhNen), cùng kiểu banner tối của trang Giải pháp. Hình minh hoạ là thẻ trắng bên phải. */}
      <section className={LOP_BANNER}>
        <NoiDungBanner
          anh={g.anhNen ?? ANH_NEN_MAC_DINH.anh}
          anhMobile={g.anhNen ? g.anhNenMobile : undefined}
          moTaAnh={g.anhNen ? (g.moTaAnhNen ?? "") : ANH_NEN_MAC_DINH.moTa}
          duongDan={[
            { nhan: "Giải pháp dịch vụ", duongDan: "/giai-phap" },
            { nhan: g.ten, duongDan: `/giai-phap/${g.slug}` },
          ]}
          nhan={<Nhan>{g.nhan}</Nhan>}
          tieuDe={g.tieuDe}
          lopTieuDe="text-[1.75rem] sm:text-[2.5rem]"
          moTa={g.gioiThieu}
          nut={
            <>
              <NutLienKet href="/#lien-he" kieu="trang" className="px-4 sm:px-5">
                Nhận tư vấn
              </NutLienKet>
              {g.video ? <NutVideo video={g.video} tai={g.slug} kieu="toi" /> : null}
              {/* Demo chạy được ở hero trang chủ là demo của trợ lý trong phần mềm. */}
              {g.slug === "tro-ly-ai-trong-phan-mem" ? (
                <NutLienKet href="/#demo-nganh" kieu="vien-toi" className="px-4 sm:px-5">
                  Xem bản demo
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

      <Khoi>
        <TieuDeKhoi tieuDe="Giải pháp khác" moTa="Các giải pháp dùng chung được một nguồn dữ liệu, kết hợp với nhau khi cần." />
        <LuoiGiaiPhap ds={ds.filter((k) => k.slug !== g.slug)} toi="trang" className="sm:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]" />
      </Khoi>

      <Khoi>
        <KhoiKeuGoi
          tieuDe="Muốn chạy thử trên dữ liệu của bạn?"
          moTa="Để lại thông tin, chuyên viên sẽ gọi lại trong ngày làm việc, tư vấn miễn phí và đề xuất cách bắt đầu."
        >
          <NutLienKet href="/#lien-he" kieu="trang">
            Liên hệ tư vấn
          </NutLienKet>
          <NutLienKet href="/#goi" kieu="vien-toi">
            Xem gói giải pháp
          </NutLienKet>
        </KhoiKeuGoi>
      </Khoi>
    </>
  );
}
