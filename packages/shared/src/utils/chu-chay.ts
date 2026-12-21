import { CAU_HINH_SITE } from "../data/site";
import type { CauHinhSite, DuLieuChung } from "../types";

/*
 * Chữ và thông tin chung của web lúc chạy (lấy từ backend, sửa ở trang quản trị).
 *
 * - Chữ: mỗi chữ trên web viết trong code kèm `chu("chữ gốc")`. Backend trả bảng "chữ gốc → chữ đã sửa" (chỉ ô đã sửa),
 *   nên chữ chưa sửa giữ nguyên trong code, bảng gửi xuống trình duyệt rất nhỏ. Khoá là chữ gốc đã chuẩn hoá
 *   (gộp khoảng trắng, mọi `{tên}` thành `{…}`), khớp cột `goc` của bảng web_chu.
 * - Thông tin chung (tên, liên hệ, menu, chân trang): `laySite()`, thiếu thì dùng CAU_HINH_SITE trong code.
 *
 * Dữ liệu nằm ở globalThis: máy chủ đặt sau khi nạp (apps/web lib/du-lieu-chung.ts), trình duyệt đặt bằng thẻ script
 * trong <head> trước khi React chạy, nên chữ lúc dựng trên máy chủ và lúc hydrate ở trình duyệt giống nhau.
 * Dữ liệu này là của chung cả web (không theo người xem), nên để ở globalThis không lẫn dữ liệu giữa các lượt.
 */

export const BIEN_CHUNG = "__kioskWeb";

type KhoChung = { [BIEN_CHUNG]?: DuLieuChung };

const kho = (): DuLieuChung | undefined => (globalThis as KhoChung)[BIEN_CHUNG];

export function datDuLieuChung(d: DuLieuChung): void {
  (globalThis as KhoChung)[BIEN_CHUNG] = d;
}

/** Khoá tra chữ: gộp khoảng trắng, `{tên}` thành `{…}`. Backend dùng cùng hàm để dựng bảng. */
export function khoaChu(goc: string): string {
  return goc
    .replace(/\{[^{}]*\}/g, "{…}")
    .replace(/\s+/g, " ")
    .trim();
}

/** Tên các chỗ điền trong chữ gốc, theo thứ tự: "Có {so} bài, {ngay}" → ["so", "ngay"]. */
export function tenChoDien(goc: string): string[] {
  return [...goc.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1] ?? "");
}

export type BienChu<T> = Record<string, T>;

/**
 * Mẫu chữ đang dùng: chữ đã sửa (nếu có), mọi `{…}` đổi lại thành `{tên}` theo thứ tự của chữ gốc,
 * nên chỗ gọi điền theo tên như viết trong code.
 */
export function mauChu(goc: string): string {
  const sua = kho()?.chu[khoaChu(goc)];
  if (sua === undefined) return goc;
  const ten = tenChoDien(goc);
  let i = 0;
  return sua.replace(/\{…\}/g, () => `{${ten[i++] ?? ""}}`);
}

/**
 * Chữ trên web (dạng chuỗi: thuộc tính alt, aria-label, placeholder, metadata, chữ trong dữ liệu).
 * Bỏ dấu `**` tô màu (chuỗi không tô màu được); cần tô màu thì dùng `chuNoi` ở apps/web.
 */
export function chu(goc: string, bien?: BienChu<string | number>): string {
  const mau = mauChu(goc).replace(/\*\*/g, "");
  if (!bien) return mau;
  return mau.replace(/\{([^{}]*)\}/g, (toan, ten: string) => (ten in bien ? String(bien[ten]) : toan));
}

/** Đổi mọi chuỗi trong một đối tượng dữ liệu (mảng, đối tượng lồng nhau) qua `chu()`. */
export function dichSau<T>(o: T): T {
  if (typeof o === "string") return chu(o) as T;
  if (Array.isArray(o)) return o.map((x: unknown) => dichSau(x)) as T;
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, dichSau(v)])) as T;
  return o;
}

/** Thông tin chung của web: bản đã xuất bản ở quản trị, chưa có thì bản trong code. */
export function laySite(): CauHinhSite {
  return kho()?.site ?? CAU_HINH_SITE;
}

/** Bảng chữ đã sửa đang dùng (để chép xuống trình duyệt). */
export function layDuLieuChung(): DuLieuChung {
  return kho() ?? { chu: {}, site: null };
}
