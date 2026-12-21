/** Mọi danh sách đều phân trang (luật chung, theo Long Đỗ). */
export const MOI_TRANG = 50;

/** Số trang từ tham số URL ?trang=, sai thì về 1. */
export const trangSo = (v: string | undefined) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n < 10_000 ? n : 1;
};

export interface Trang<T> {
  ds: T[];
  tong: number;
  trang: number;
}
