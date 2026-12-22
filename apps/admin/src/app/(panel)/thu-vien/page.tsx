import { ChanBang, OTimCongCu, TheBang, ThanhCongCu, VienLoc } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { FormTaiAnh } from "@/features/media/components/FormTaiAnh";
import { TheAnh } from "@/features/media/components/TheAnh";
import { dsAnhTrang } from "@/features/media/queries";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";

export const metadata = { title: "Thư viện ảnh" };
export const dynamic = "force-dynamic";

export default async function ThuVien({ searchParams }: { searchParams: Promise<{ tm?: string; q?: string; trang?: string }> }) {
  const sp = await searchParams;
  const tm = (sp.tm ?? "").slice(0, 60);
  const q = (sp.q ?? "").slice(0, 80);
  let kq;
  try {
    kq = await dsAnhTrang(tm, q, trangSo(sp.trang));
  } catch (e) {
    return <LoiKetNoi muc="Thư viện ảnh" chiTiet={loiCua(e)} />;
  }
  const tong = kq.thuMucDs.reduce((a, x) => a + x.n, 0);
  const href = (k: string, so = 1) => `/thu-vien?${new URLSearchParams({ ...(k ? { tm: k } : {}), ...(q ? { q } : {}), ...(so > 1 ? { trang: String(so) } : {}) })}`;
  return (
    <>
      <DauTrang muc="Thư viện ảnh" tieuDe="Thư viện ảnh" dem={`${tong} ảnh`} />
      <ThanTrang>
        <ThanhCongCu phai={<FormTaiAnh dsThuMuc={kq.thuMucDs.map((x) => x._id)} />}>
          <VienLoc ds={[{ khoa: "", ten: "Tất cả", so: tong, href: href("") }, ...kq.thuMucDs.map((x) => ({ khoa: x._id, ten: x._id, so: x.n, href: href(x._id) }))]} dangChon={tm} />
          <OTimCongCu giaTri={q} goiY="Tìm tên ảnh, mô tả" giu={{ tm }} action="/thu-vien" />
        </ThanhCongCu>
        <TheBang
          chan={
            <ChanBang
              tong={kq.tong}
              trang={kq.trang}
              moiTrang={MOI_TRANG}
              donVi="ảnh"
              href={(so) => href(tm, so)}
              them={<span className="hidden text-xs text-ink-3 sm:inline">· Chỉ .webp dưới 1 MB; ảnh đang dùng thì không xoá được; xoá là xoá mềm, tệp vẫn giữ.</span>}
            />
          }
        >
          {kq.ds.length ? (
            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-[repeat(auto-fill,minmax(11.5rem,1fr))]">
              {kq.ds.map((a) => (
                <TheAnh key={`${a._id}|${a.alt}`} duong={a.duong} ten={a.ten} rong={a.rong} cao={a.cao} kb={a.kb} alt={a.alt} dung={a.dung} />
              ))}
            </div>
          ) : (
            <p className="px-4 py-14 text-center text-sm text-ink-3">Không có ảnh phù hợp.</p>
          )}
        </TheBang>
      </ThanTrang>
    </>
  );
}
