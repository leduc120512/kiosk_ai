export const dinhDangSo = (n: number): string => n.toLocaleString("vi-VN");

/** "2026-12-01" thành "01/12/2026". */
export const dinhDangNgay = (iso: string): string => {
  const [nam, thang, ngay] = iso.slice(0, 10).split("-");
  return ngay && thang && nam ? `${ngay}/${thang}/${nam}` : iso;
};

/** Thời lượng video: 75 thành "1:15". */
export const dinhDangThoiLuong = (giay: number): string => `${Math.floor(giay / 60)}:${String(Math.round(giay) % 60).padStart(2, "0")}`;

/** Điền giá trị vào mẫu câu có chỗ trống `{ten}`: dienMau("Có {so} gói", { so: 3 }) ra "Có 3 gói". */
export const dienMau = (mau: string, giaTri: Record<string, string | number>): string =>
  mau.replace(/\{(\w+)\}/g, (_, khoa: string) => String(giaTri[khoa] ?? ""));

/** Che bớt số điện thoại khi nhắc lại cho người dùng: "0912345678" ra "09xx xxx 678". "+84..." đổi về "0...". */
export const anSoDienThoai = (so: string): string => {
  let s = so.replace(/[^\d+]/g, "");
  if (s.startsWith("+84")) s = `0${s.slice(3)}`;
  else if (s.startsWith("84") && s.length >= 11) s = `0${s.slice(2)}`;
  return s.length >= 6 ? `${s.slice(0, 2)}xx xxx ${s.slice(-3)}` : s;
};

/** Cắt chữ cho vừa `toiDa` ký tự, cắt ở ranh giới từ và thêm dấu ba chấm. Đủ ngắn thì giữ nguyên. */
export const catTheoTu = (v: string, toiDa: number): string => {
  const s = v.replace(/\s+/g, " ").trim();
  if (s.length <= toiDa) return s;
  const doan = s.slice(0, toiDa);
  const cat = doan.lastIndexOf(" ");
  return `${doan.slice(0, cat > 0 ? cat : toiDa - 1).replace(/[\s,.;:]+$/, "")}…`;
};
