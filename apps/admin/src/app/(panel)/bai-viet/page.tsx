import Link from "@/components/common/Link";
import { BangBaiViet } from "@/features/posts/components/BangBaiViet";
import { LocBai } from "@/features/posts/components/LocBai";
import { ChanBang, TabDem, ThanhCongCu } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { NUT_CHINH } from "@/components/common/ui";
import { demBaiViet, dsBaiViet } from "@/features/posts/queries";
import { thongTinWeb } from "@/features/dashboard/queries";
import { ngay } from "@/lib/dinh-dang";
import { CHU_DE_BAI, laTrangThai, TT_BAI } from "@/lib/trang-thai";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";

export const metadata = { title: "Bài viết" };
export const dynamic = "force-dynamic";

export default async function BaiViet({ searchParams }: { searchParams: Promise<{ tt?: string; cm?: string; q?: string; trang?: string }> }) {
  const sp = await searchParams;
  const tab = laTrangThai(TT_BAI, sp.tt) ? sp.tt : "tat-ca";
  const cm = CHU_DE_BAI.includes(sp.cm ?? "") ? (sp.cm ?? "") : "";
  const q = (sp.q ?? "").slice(0, 80);
  let du;
  try {
    du = await Promise.all([dsBaiViet(tab, cm, q, trangSo(sp.trang)), demBaiViet(), thongTinWeb()]);
  } catch (e) {
    return <LoiKetNoi muc="Bài viết" chiTiet={loiCua(e)} />;
  }
  const [kq, dem, web] = du;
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
          <LocBai tab={tab} q={q} cm={cm} dsChuDe={CHU_DE_BAI} />
          {q || cm ? (
            <Link href={`/bai-viet${tab !== "tat-ca" ? `?tt=${tab}` : ""}`} className="text-xs font-medium text-ink-2 hover:text-brand-chu hover:underline">
              Bỏ lọc
            </Link>
          ) : null}
        </ThanhCongCu>
        <BangBaiViet
          key={`${tab}|${cm}|${q}|${kq.trang}`}
          tab={tab}
          urlWeb={web.urlWeb}
          boLoc={q || cm ? `/bai-viet${tab !== "tat-ca" ? `?tt=${tab}` : ""}` : undefined}
          chan={
            <ChanBang
              tong={kq.tong}
              trang={kq.trang}
              moiTrang={MOI_TRANG}
              donVi="bài"
              href={(so) => link(tab, so)}
            />
          }
          ds={ds.map((b) => ({
            id: b._id,
            slug: b.slug,
            tieuDe: b.tieuDe,
            chuDe: b.chuDe,
            tacGia: b.tacGia,
            trangThai: b.trangThai,
            ngay: b.trangThai === "da-xoa" ? `Xoá ${ngay(b.xoaLuc)}` : ngay(b.ngayDang),
            noiBat: b.noiBat,
            anh: b.anh,
            khongIndex: b.khongIndex,
          }))}
        />
      </ThanTrang>
    </>
  );
}
