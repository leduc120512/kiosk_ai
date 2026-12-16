import type { BaiViet } from "../types";
import { khopTuKhoa } from "./tim-chu";

/** Giá trị các ô lọc ở trang Tin tức. Chuỗi rỗng là không lọc theo ô đó. */
export interface BoLocBaiViet {
  tuKhoa: string;
  chuDe: string;
  /** Tháng đăng, dạng "2026-11". */
  thang: string;
}

type BaiDeLoc = Pick<BaiViet, "tieuDe" | "tomTat" | "chuDe" | "ngayDang">;

const thangCua = (b: BaiDeLoc) => b.ngayDang.slice(0, 7);

/** "2026-11" thành "Tháng 11/2026". */
export const dinhDangThang = (v: string): string => {
  const [nam, thang] = v.split("-");
  return nam && thang ? `Tháng ${thang}/${nam}` : v;
};

/** Lọc bài viết: mọi ô đã chọn đều phải khớp. Từ khoá tìm trong tiêu đề, tóm tắt và chủ đề. */
export function locBaiViet<T extends BaiDeLoc>(ds: T[], { tuKhoa, chuDe, thang }: BoLocBaiViet): T[] {
  return ds.filter(
    (b) => khopTuKhoa(`${b.tieuDe} ${b.tomTat} ${b.chuDe}`, tuKhoa) && (!chuDe || b.chuDe === chuDe) && (!thang || thangCua(b) === thang),
  );
}

/** Chủ đề đang có bài, kèm số bài, theo thứ tự xuất hiện. */
export function demChuDe(ds: Pick<BaiViet, "chuDe">[]): { ten: string; so: number }[] {
  const dem = new Map<string, number>();
  for (const b of ds) dem.set(b.chuDe, (dem.get(b.chuDe) ?? 0) + 1);
  return [...dem].map(([ten, so]) => ({ ten, so }));
}

/** Các tháng đang có bài, mới nhất trước. */
export const thangCoBai = (ds: BaiDeLoc[]): string[] => [...new Set(ds.map(thangCua))].sort().reverse();

/** Bài nên đọc tiếp sau bài `b`: cùng chủ đề lên trước, thiếu thì lấy bài mới nhất. */
export function baiLienQuan<T extends Pick<BaiViet, "slug" | "chuDe">>(ds: T[], b: Pick<BaiViet, "slug" | "chuDe">, so: number): T[] {
  const khac = ds.filter((k) => k.slug !== b.slug);
  return [...khac.filter((k) => k.chuDe === b.chuDe), ...khac.filter((k) => k.chuDe !== b.chuDe)].slice(0, so);
}
