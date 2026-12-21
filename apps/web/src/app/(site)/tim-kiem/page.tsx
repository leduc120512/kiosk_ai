import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { laySite, timTrongWeb, TU_KHOA_TOI_DA, type VideoTimThay } from "@kiosk-ai/shared/utils";
import { DuongDan } from "@/components/ui/DuongDan";
import { NutBam, NutLienKet } from "@/components/ui/NutBam";
import { TheGon } from "@/components/ui/TheGon";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { layGoiYTim, linkTim } from "@/features/search/goi-y";
import { TabKetQua, type NhomKetQua } from "@/features/search/TabKetQua";
import { TheVideo } from "@/features/search/TheVideo";
import { LOP_LUOI_BAI, TheBai } from "@/features/news/TheBai";
import { TheViTri } from "@/features/careers/TheViTri";
import { chu, chuNoi } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { bieuTuongChinhSach } from "@/lib/menu";
import { taoMetadata } from "@/lib/seo";

/** SSR: kết quả theo từ khoá của từng người. Không cho Google lập chỉ mục. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  await napChung();
  return taoMetadata({
    tieuDe: chu("Tìm kiếm"),
    moTa: chu("Tìm bài viết, giải pháp, video, vị trí tuyển dụng và chính sách trên web Kiosk AI."),
    duongDan: "/tim-kiem",
    khongIndex: true,
  });
}

const LOP_LUOI = "grid gap-2.5 sm:grid-cols-3 sm:gap-5";

interface ThamSoTrang {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Video của web, mỗi video một lần dù dùng ở nhiều trang. */
function gomVideo(ds: (VideoTimThay | null)[]): VideoTimThay[] {
  const theo = new Map<string, VideoTimThay>();
  for (const v of ds) {
    const khoa = v?.video.youtube ?? v?.video.tep;
    if (v && khoa && !theo.has(khoa)) theo.set(khoa, v);
  }
  return [...theo.values()];
}

async function layKetQua(tuKhoa: string) {
  const [baiViet, giaiPhap, tuyenDung, chinhSach] = await Promise.all([
    duLieu.layDanhSachBaiViet(),
    duLieu.layDanhSachGiaiPhap(),
    duLieu.layViTriTuyenDung(),
    duLieu.layDanhSachChinhSach(),
  ]);
  const chung = laySite().videoGioiThieu;
  const video = gomVideo([
    chung ? { video: chung, moTa: chu("Xem nhanh sáu giải pháp AI của Kiosk AI."), duongDan: "/ve-chung-toi" } : null,
    ...giaiPhap.map((g) => (g.video ? { video: g.video, moTa: g.tomTat, duongDan: `/giai-phap/${g.slug}` } : null)),
    ...baiViet.map((b) => (b.video ? { video: b.video, moTa: b.tieuDe, duongDan: `/tin-tuc/${b.slug}` } : null)),
  ]);
  return timTrongWeb({ baiViet, giaiPhap, video, tuyenDung, chinhSach }, tuKhoa);
}

function GoiY() {
  return (
    <ul className="flex flex-wrap gap-2">
      {layGoiYTim().map((g) => (
        <li key={g}>
          <Link
            href={linkTim(g)}
            prefetch={false}
            className="inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm text-txt transition hover:border-brand hover:bg-brand-nhat hover:text-brand"
          >
            {g}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function TimKiem({ searchParams }: ThamSoTrang) {
  await napChung();
  const { q, muc } = await searchParams;
  const tuKhoa = typeof q === "string" ? q.trim().slice(0, TU_KHOA_TOI_DA) : "";
  const kq = await layKetQua(tuKhoa);

  const nhom: NhomKetQua[] = [
    { khoa: "bai-viet", nhan: chu("Bài viết"), lopLuoi: LOP_LUOI_BAI, the: kq.baiViet.map(({ noiDung: _, ...b }) => <TheBai key={b.slug} b={b} />) },
    {
      khoa: "giai-phap",
      nhan: chu("Giải pháp dịch vụ"),
      lopLuoi: LOP_LUOI,
      the: kq.giaiPhap.map((g) => <TheGon key={g.slug} href={`/giai-phap/${g.slug}`} bieuTuong={g.bieuTuong} ten={g.ten} moTa={g.tomTat} />),
    },
    { khoa: "video", nhan: chu("Video"), lopLuoi: "grid gap-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10", the: kq.video.map((v) => <TheVideo key={v.duongDan} v={v} />) },
    { khoa: "tuyen-dung", nhan: chu("Tuyển dụng"), lopLuoi: LOP_LUOI, the: kq.tuyenDung.map((v) => <TheViTri key={v.id} v={v} />) },
    {
      khoa: "chinh-sach",
      nhan: chu("Chính sách"),
      lopLuoi: LOP_LUOI,
      the: kq.chinhSach.map((c) => <TheGon key={c.slug} href={`/${c.slug}`} bieuTuong={bieuTuongChinhSach(`/${c.slug}`)} ten={c.ten} moTa={c.moTa} />),
    },
  ];
  const tong = nhom.reduce((t, n) => t + n.the.length, 0);
  // Mở tab trên link; không có thì mở tab đầu tiên có kết quả.
  const theoLink = nhom.findIndex((n) => n.khoa === muc);
  const dau = theoLink >= 0 ? theoLink : Math.max(0, nhom.findIndex((n) => n.the.length > 0));

  return (
    <>
      <div className="border-b border-line bg-soft">
        <div className="khung py-4 sm:py-7">
          <DuongDan ds={[{ nhan: chu("Tìm kiếm"), duongDan: "/tim-kiem" }]} />
        </div>
      </div>
      <section className="khung py-7 sm:py-14">
        <div className="mb-6 grid gap-4 sm:mb-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] sm:items-center sm:gap-10">
          <div className="grid gap-1.5">
            <TieuDeTrang className="break-words">
              {tuKhoa ? chuNoi("Tìm kiếm theo từ khoá **“{tuKhoa}”**", { tuKhoa }) : chu("Tìm kiếm")}
            </TieuDeTrang>
            <p className="text-txt">
              {tuKhoa
                ? tong > 0
                  ? chu("Có {tong} kết quả.", { tong })
                  : chu("Chưa có kết quả nào khớp.")
                : chu("Gõ từ khoá để tìm bài viết, giải pháp, video, vị trí tuyển dụng và chính sách.")}
            </p>
          </div>
          <Form action="/tim-kiem" role="search" className="flex items-center gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">{chu("Từ khoá")}</span>
              <input
                key={tuKhoa}
                name="q"
                type="search"
                enterKeyHint="search"
                required
                maxLength={TU_KHOA_TOI_DA}
                defaultValue={tuKhoa}
                placeholder={chu("Tìm từ khoá khác")}
                autoComplete="off"
                className="h-12 w-full rounded-full border border-line bg-white px-5 text-base text-ink placeholder:text-mute focus:border-brand focus:ring-[0.1875rem] focus:ring-brand/15 focus:outline-none"
              />
            </label>
            <NutBam type="submit" className="h-12 flex-none">
              {chu("Tìm")}
            </NutBam>
          </Form>
        </div>

        {tong > 0 ? (
          <TabKetQua key={tuKhoa} tuKhoa={tuKhoa} ds={nhom} dau={dau} />
        ) : (
          <div className="grid justify-items-start gap-4 rounded-2xl border border-line bg-soft p-5 sm:p-8">
            <p className="font-medium text-ink">{tuKhoa ? chu("Thử từ ngắn hơn, hoặc một trong các từ hay tìm:") : chu("Từ hay tìm:")}</p>
            <GoiY />
            {tuKhoa ? <NutLienKet href="/#lien-he">{chu("Hỏi chuyên viên tư vấn")}</NutLienKet> : null}
          </div>
        )}
      </section>
    </>
  );
}
