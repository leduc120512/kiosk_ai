import { ChanBang, OTimCongCu, TheBang, ThanhCongCu, VienLoc } from "@/components/layout/Bang";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { LoiKetNoi, loiCua } from "@/components/common/LoiKetNoi";
import { FormTaiAnh } from "@/features/media/components/FormTaiAnh";
import { TheAnh } from "@/features/media/components/TheAnh";
import { dsAnhTrang } from "@/features/media/queries";
import { MOI_TRANG, trangSo } from "@/lib/phan-trang";

export const metadata = { title: "Thư viện ảnh" };
export const dynamic = "force-dynamic";

export default async function ThuVien({ searchParams }: { searchParams: Promise<{ tm?: string; q?: string; thieu?: string; trang?: string }> }) {
  const sp = await searchParams;
  const tm = (sp.tm ?? "").slice(0, 60);
  const q = (sp.q ?? "").slice(0, 80);
  const thieu = sp.thieu === "1";
  let kq;
  try {
    kq = await dsAnhTrang({ thuMuc: tm, q, thieuMoTa: thieu, trang: trangSo(sp.trang) });
  } catch (e) {
    return <LoiKetNoi muc="Thư viện ảnh" chiTiet={loiCua(e)} />;
  }
  const href = (loc: { tm?: string; thieu?: boolean }, so = 1) => `/thu-vien?${new URLSearchParams({ ...(loc.tm ? { tm: loc.tm } : {}), ...(loc.thieu ? { thieu: "1" } : {}), ...(q ? { q } : {}), ...(so > 1 ? { trang: String(so) } : {}) })}`;
  // "Thiếu mô tả ảnh" lọc trên mọi thư mục, nên đứng cùng hàng với các thư mục như một lựa chọn riêng.
  const LOC_THIEU = "?thieu";
  const loc = [
    { khoa: "", ten: "Tất cả", so: kq.tatCa, href: href({}) },
    { khoa: LOC_THIEU, ten: "Thiếu mô tả ảnh", so: kq.soThieuMoTa, href: href({ thieu: true }) },
    ...kq.thuMucDs.map((x) => ({ khoa: x._id, ten: x._id, so: x.n, href: href({ tm: x._id }) })),
  ];
  return (
    <>
      <DauTrang muc="Thư viện ảnh" tieuDe="Thư viện ảnh" dem={`${kq.tatCa} ảnh`} />
      <ThanTrang>
        <ThanhCongCu phai={<FormTaiAnh dsThuMuc={kq.thuMucDs.map((x) => x._id)} />}>
          <OTimCongCu giaTri={q} goiY="Tìm tên ảnh, mô tả" giu={{ tm, thieu: thieu ? "1" : "" }} action="/thu-vien" />
        </ThanhCongCu>
        <TheBang
          dau={<VienLoc ds={loc} dangChon={thieu ? LOC_THIEU : tm} />}
          chan={
            <ChanBang
              tong={kq.tong}
              trang={kq.trang}
              moiTrang={MOI_TRANG}
              donVi="ảnh"
              href={(so) => href({ tm, thieu }, so)}
              them={<span className="hidden text-xs text-ink-3 sm:inline">· Ảnh đang dùng trên web thì không xoá được</span>}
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
            <p className="px-4 py-14 text-center text-sm text-ink-3">{thieu && !q ? "Ảnh nào cũng đã có mô tả." : "Không có ảnh phù hợp."}</p>
          )}
        </TheBang>
      </ThanTrang>
    </>
  );
}
