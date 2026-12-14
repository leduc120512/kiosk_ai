export const dinhDangSo = (n: number): string => n.toLocaleString("vi-VN");

/** "2026-12-01" thành "01/12/2026". */
export const dinhDangNgay = (iso: string): string => {
  const [nam, thang, ngay] = iso.slice(0, 10).split("-");
  return ngay && thang && nam ? `${ngay}/${thang}/${nam}` : iso;
};
