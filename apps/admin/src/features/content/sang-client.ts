import type { DuLieuOChu } from "@/features/content/components/OChu";
import type { DuLieuSection } from "@/features/content/components/TheSection";
import type { ChuWeb, DanhSachWeb, SectionWeb } from "@/lib/kieu";
import { nhanO } from "./nhan-o";
import { linkXemPhan } from "./xem-tren-web";

/** Gọn một ô chữ cho component trình duyệt, kèm nhãn theo chỗ hiện trên web. */
export const oChoClient = (o: ChuWeb, stt: number): DuLieuOChu => ({ id: o._id, nhan: nhanO(o, stt), nhanKe: o.nhan, goc: o.goc, giaTri: o.giaTri, banNhap: o.banNhap });

/** Trong một phần còn ô trùng nhãn ("Chữ trên nút"...) thì thêm vài chữ gốc vào nhãn, trùng nữa thì đánh số, để biết đang sửa chỗ nào. */
export function nhanKhongTrung<T extends DuLieuOChu>(ds: T[]): T[] {
  const lap = (x: T[]) => {
    const dem = new Map<string, number>();
    for (const o of x) dem.set(o.nhan, (dem.get(o.nhan) ?? 0) + 1);
    return (o: T) => (dem.get(o.nhan) ?? 0) > 1;
  };
  const trung = lap(ds);
  const them = ds.map((o) => (trung(o) ? { ...o, nhan: `${o.nhan}: “${o.goc.length > 32 ? `${o.goc.slice(0, 32).trimEnd()}…` : o.goc}”` } : o));
  const conTrung = lap(them);
  const so = new Map<string, number>();
  return them.map((o) => {
    if (!conTrung(o)) return o;
    const n = (so.get(o.nhan) ?? 0) + 1;
    so.set(o.nhan, n);
    return { ...o, nhan: `${o.nhan} (${n})` };
  });
}

/** Gọn dữ liệu MongoDB thành dữ liệu cho component trình duyệt (chỉ trường cần). `urlTrang`: địa chỉ thật của trang trên web, null khi không có. */
export function sectionChoClient(s: SectionWeb, chu: ChuWeb[], danhSach: DanhSachWeb[], trang: string, urlTrang: string | null): DuLieuSection {
  const ds = s.ds ? danhSach.find((d) => d._id === s.ds) : undefined;
  const cua = chu.filter((o) => o.section === s.id);
  const o = nhanKhongTrung(cua.map((x, i) => ({ ...oChoClient(x, i + 1), tep: x.tep })));
  return {
    id: s.id,
    ten: s.ten,
    mo: s.mo,
    muc: s.muc,
    o,
    ds: ds ? { id: ds._id, cot: ds.cot, cotNhieuDong: ds.cotNhieuDong, giaTri: ds.giaTri, banNhap: ds.banNhap } : undefined,
    xem: urlTrang ? linkXemPhan(urlTrang, trang, s.id, o) : null,
  };
}
