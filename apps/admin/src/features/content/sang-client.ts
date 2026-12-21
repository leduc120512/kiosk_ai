import type { DuLieuSection } from "@/features/content/components/TheSection";
import type { ChuWeb, DanhSachWeb, SectionWeb } from "@/lib/kieu";

/** Gọn dữ liệu MongoDB thành dữ liệu cho component trình duyệt (chỉ trường cần). */
export function sectionChoClient(s: SectionWeb, chu: ChuWeb[], danhSach: DanhSachWeb[]): DuLieuSection {
  const ds = s.ds ? danhSach.find((d) => d._id === s.ds) : undefined;
  return {
    id: s.id,
    ten: s.ten,
    mo: s.mo,
    muc: s.muc,
    o: chu.filter((o) => o.section === s.id).map((o) => ({ id: o._id, nhan: o.nhan, goc: o.goc, giaTri: o.giaTri, banNhap: o.banNhap, tep: o.tep })),
    ds: ds ? { id: ds._id, cot: ds.cot, cotNhieuDong: ds.cotNhieuDong, giaTri: ds.giaTri, banNhap: ds.banNhap } : undefined,
  };
}
