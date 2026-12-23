import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catTheoTu, dinhDangNgay } from "@kiosk-ai/shared/utils";
import { Khoi } from "@/components/ui/Khoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { HopUngTuyen } from "@/features/careers/HopUngTuyen";
import { layPhucLoi } from "@/features/careers/KhoiViSao";
import { DsThongTin, thongTinViTri } from "@/features/careers/MucThongTin";
import { NhanTuyen } from "@/features/careers/NhanTuyen";
import { NutChepLink } from "@/features/careers/NutChepLink";
import { NutUngTuyen } from "@/features/careers/NutUngTuyen";
import { TheViTri } from "@/features/careers/TheViTri";
import { chu } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { taoMetadata } from "@/lib/seo";

/** ISR theo slug (id vị trí), làm mới 10 phút: tin quá hạn tự mất trong vòng 10 phút. */
export const revalidate = 600;
export const dynamicParams = true;

const SO_VI_TRI_KHAC = 2;
/** Google cắt mô tả dài hơn mức này. */
const MO_TA_TOI_DA = 160;

interface ThamSoTrang {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const ds = await duLieu.layViTriTuyenDung();
  return ds.map((v) => ({ slug: v.id }));
}

export async function generateMetadata({ params }: ThamSoTrang): Promise<Metadata> {
  await napChung();
  const { slug } = await params;
  const v = (await duLieu.layViTriTuyenDung()).find((x) => x.id === slug);
  if (!v) return taoMetadata({ tieuDe: chu("Không tìm thấy vị trí"), moTa: "", duongDan: "/tuyen-dung", khongIndex: true });
  return taoMetadata({
    tieuDe: chu("Tuyển {ten}", { ten: v.ten }),
    moTa: catTheoTu(
      chu("Kiosk AI tuyển {ten} tại {diaDiem}, kinh nghiệm: {kinhNghiem}. {viecLam}.", {
        ten: v.ten,
        diaDiem: v.diaDiem,
        kinhNghiem: v.kinhNghiem.toLowerCase(),
        viecLam: v.viecLam.slice(0, 2).join(". "),
      }),
      MO_TA_TOI_DA,
    ),
    duongDan: `/tuyen-dung/${v.id}`,
    khongIndex: v.khongIndex,
  });
}

export default async function ChiTietViTri({ params }: ThamSoTrang) {
  await napChung();
  const { slug } = await params;
  const ds = await duLieu.layViTriTuyenDung();
  const v = ds.find((x) => x.id === slug);
  if (!v) notFound();

  // Cùng nhóm lên trước.
  const conLai = ds.filter((x) => x.id !== v.id);
  const khac = [...conLai.filter((x) => x.phongBan === v.phongBan), ...conLai.filter((x) => x.phongBan !== v.phongBan)].slice(0, SO_VI_TRI_KHAC);
  const noiDung = [
    { ten: chu("Mô tả công việc"), ds: v.viecLam },
    { ten: chu("Yêu cầu"), ds: v.yeuCau },
    { ten: chu("Điểm cộng"), ds: v.diemCong },
    { ten: chu("Quyền lợi"), ds: layPhucLoi().map((p) => `${p.tieuDe}: ${p.moTa.charAt(0).toLowerCase()}${p.moTa.slice(1)}`) },
  ].filter((muc) => muc.ds.length > 0);

  return (
    <>
      <section className={`${LOP_BANNER} min-h-64 sm:min-h-88`}>
        <NoiDungBanner
          anh="/images/banner-tuyen-dung.webp"
          moTaAnh={chu("Văn phòng mở với cửa kính lớn, vài người đang làm việc tại bàn")}
          lopAnh="object-[45%_60%] sm:object-[50%_55%]"
          duongDan={[
            { nhan: chu("Tuyển dụng"), duongDan: "/tuyen-dung" },
            { nhan: v.ten, duongDan: `/tuyen-dung/${v.id}` },
          ]}
          nhan={<NhanTuyen gap={v.tuyenGap} nenToi />}
          tieuDe={v.ten}
          lopTieuDe="text-[1.75rem] sm:text-[2.75rem]"
          moTa={chu("Ngành {nganh}, làm việc tại {diaDiem}. Nhận hồ sơ đến hết ngày {hanNop}.", {
            nganh: v.phongBan,
            diaDiem: v.diaDiem,
            hanNop: dinhDangNgay(v.hanNop),
          })}
        />
      </section>
      <Khoi className="pt-5 sm:pt-12">
        <DsThongTin
          ds={thongTinViTri(v, ["luong", "diaDiem", "kinhNghiem"])}
          co="to"
          className="mb-3 grid-cols-[1.25fr_1fr] rounded-2xl bg-white p-5 shadow-lg shadow-ink/5 sm:mb-6 sm:grid-cols-3 sm:px-10 sm:py-8"
        />
        <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(17rem,24rem)] sm:gap-6">
          {/* Mobile: thông tin chung và nút ứng tuyển lên trước phần mô tả. */}
          <aside aria-label={chu("Thông tin chung")} className="rounded-2xl bg-white p-5 shadow-lg shadow-ink/5 sm:sticky sm:top-25 sm:order-last sm:p-7">
            <h2 className="text-lg">{chu("Thông tin chung")}</h2>
            <DsThongTin ds={thongTinViTri(v, ["hinhThuc", "nganh", "hanNop"])} className="mt-4 grid-cols-[1.25fr_1fr] sm:mt-5 sm:grid-cols-1" />
            <div className="mt-5 grid gap-2.5 sm:mt-6">
              <NutUngTuyen viTri={v.id} className="min-h-12 w-full text-base">
                {chu("Ứng tuyển ngay")}
              </NutUngTuyen>
              <NutChepLink className="w-full" />
            </div>
          </aside>

          <div className="grid gap-7 rounded-2xl bg-white p-5 shadow-lg shadow-ink/5 sm:gap-9 sm:p-10">
            {noiDung.map((muc) => (
              <section key={muc.ten}>
                <h2 className="text-lg sm:text-xl">{muc.ten}</h2>
                <ul className="mt-3 grid gap-2 leading-relaxed text-txt sm:mt-4 sm:gap-2.5">
                  {muc.ds.map((m) => (
                    <li key={m} className="relative pl-4.5 before:absolute before:top-[0.65em] before:left-0.5 before:size-1.5 before:rounded-full before:bg-brand">
                      {m}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <section className="border-t border-line pt-6 sm:pt-8">
              <h2 className="text-lg sm:text-xl">{chu("Cách ứng tuyển")}</h2>
              <p className="mt-3 leading-relaxed text-txt">
                {chu("Bấm Ứng tuyển ngay, điền thông tin và đính kèm CV trước ngày {hanNop}. Chúng tôi phản hồi trong 5 ngày làm việc.", {
                  hanNop: dinhDangNgay(v.hanNop),
                })}
              </p>
              <NutUngTuyen viTri={v.id} className="mt-4">
                {chu("Ứng tuyển ngay")}
              </NutUngTuyen>
            </section>
          </div>
        </div>

        {khac.length > 0 ? (
          <section className="mt-10 sm:mt-18">
            <div className="mb-4 flex items-center justify-between gap-4 sm:mb-7">
              <h2 className="text-xl sm:text-2xl">{chu("Vị trí khác")}</h2>
              <NutLienKet href="/tuyen-dung" kieu="vien" className="min-h-10">
                {chu("Xem tất cả")}
              </NutLienKet>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-6">
              {khac.map((x) => (
                <li key={x.id}>
                  <TheViTri v={x} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Khoi>
      <HopUngTuyen ds={ds.map(({ id, ten }) => ({ id, ten }))} />
    </>
  );
}
