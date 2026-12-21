import Link from "next/link";
import { BangBaiViet } from "@/features/posts/components/BangBaiViet";
import { LocBai } from "@/features/posts/components/LocBai";
import { ChanBang, TabDem, ThanhCongCu } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { NUT_CHINH } from "@/components/common/ui";
import { demBaiViet, dsBaiViet } from "@/features/posts/queries";
import { CHU_DE_BAI, laTrangThai, TT_BAI } from "@/lib/trang-thai";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";

export const metadata = { title: "Bài viết" };
export const dynamic = "force-dynamic";

const ngay = (iso: string) => (iso ? new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(iso)) : "");

export default async function BaiViet({ searchParams }: { searchParams: Promise<{ tt?: string; cm?: string; q?: string; trang?: string }> }) {
  const sp = await searchParams;
  const tab = laTrangThai(TT_BAI, sp.tt) ? sp.tt : "tat-ca";
  const cm = CHU_DE_BAI.includes(sp.cm ?? "") ? (sp.cm ?? "") : "";
  const q = (sp.q ?? "").slice(0, 80);
  let du;
  try {
    du = await Promise.all([dsBaiViet(tab, cm, q, trangSo(sp.trang)), demBaiViet()]);
  } catch (e) {
    return <LoiKetNoi muc="Bài viết" chiTiet={loiCua(e)} />;
  }
  const [kq, dem] = du;
  const ds = kq.ds;
  const tabs: [string, string][] = [["tat-ca", "Tất cả"], ...Object.entries(TT_BAI).map(([k, x]): [string, string] => [k, x.ten])];
  const link = (t: string, so = 1) => `/bai-viet?${new URLSearchParams({ ...(t !== "tat-ca" ? { tt: t } : {}), ...(cm ? { cm } : {}), ...(q ? { q } : {}), ...(so > 1 ? { trang: String(so) } : {}) })}`;
  return (
    <>
      <DauTrang muc="Bài viết" tieuDe="Bài viết" dem={`${dem["tat-ca"] ?? 0} bài`} />
      <ThanTrang>
        <TabDem nhan="Trạng thái bài" dangChon={tab} ds={tabs.map(([k, ten]) => ({ khoa: k, ten, so: dem[k] ?? 0, href: link(k) }))} />
        <ThanhCongCu
          phai={
            <Link href="/bai-viet/moi" className={NUT_CHINH}>
              <BieuTuong ten="plus" />
              Viết bài
            </Link>
          }
        >
          <LocBai key={`${tab}|${cm}|${q}`} tab={tab} q={q} cm={cm} dsChuDe={CHU_DE_BAI} />
          {q || cm ? (
            <Link href={link(tab)} className="text-xs font-medium text-ink-2 hover:text-brand-chu hover:underline">
              Bỏ lọc
            </Link>
          ) : null}
        </ThanhCongCu>
        <BangBaiViet
          key={`${tab}|${cm}|${q}|${kq.trang}`}
          tab={tab}
          chan={
            <ChanBang
              tong={kq.tong}
              trang={kq.trang}
              moiTrang={MOI_TRANG}
              donVi="bài"
              href={(so) => link(tab, so)}
              them={<span className="hidden text-xs text-ink-3 sm:inline">· Lượt xem đếm khi web nối vào máy chủ (bước sau).</span>}
            />
          }
          ds={ds.map((b) => ({
            id: b._id,
            slug: b.slug,
            tieuDe: b.tieuDe,
            chuDe: b.chuDe,
            tacGia: b.tacGia,
            trangThai: b.trangThai,
            ngay: b.trangThai === "da-xoa" ? `Xóa ${ngay(b.xoaLuc?.toISOString() ?? "")}` : ngay(b.ngayDang),
            luotXem: b.luotXem,
            noiBat: b.noiBat,
            anh: b.anh,
            khongIndex: b.khongIndex,
          }))}
        />
      </ThanTrang>
    </>
  );
}
