import type { KhoiChinhSach, MucChinhSach } from "@kiosk-ai/shared/types";

/** Khoá chỉ quyết định cách vẽ (biểu tượng, màu...), có giá trị cũng không tính là có nội dung. */
const KHOA_KIEU_VE = new Set(["kieu", "hinh", "mau", "kenh", "cua", "mucDo", "haiCot"]);

/** Có nội dung để hiện không: chữ không trống, số lớn hơn 0, hoặc có ít nhất một ô con như vậy. */
export function coNoiDung(x: unknown): boolean {
  if (typeof x === "string") return x.trim() !== "";
  if (typeof x === "number") return x > 0;
  if (Array.isArray(x)) return x.some(coNoiDung);
  if (x && typeof x === "object") return Object.entries(x).some(([k, v]) => !KHOA_KIEU_VE.has(k) && coNoiDung(v));
  return false;
}

/** Bỏ dòng trống của khối dạng danh sách; không còn dòng nào thì bỏ cả khối. */
function locDs<B extends { ds: unknown[] }>(b: B, con: (m: B["ds"][number]) => boolean = coNoiDung): B | null {
  const ds = b.ds.filter(con);
  return ds.length ? { ...b, ds } : null;
}

function locKhoi(b: KhoiChinhSach): KhoiChinhSach | null {
  switch (b.kieu) {
    case "bang": {
      const hang = b.hang.filter(coNoiDung);
      return hang.length ? { ...b, hang } : null;
    }
    case "hoi-dap": {
      const moi = { ...b, doan: b.doan.filter(coNoiDung), tin: b.tin.filter((t) => coNoiDung(t.chu)) };
      return moi.doan.length || moi.tin.length ? moi : null;
    }
    case "nguoi-phu-trach":
      return coNoiDung(b) ? { ...b, lienHe: b.lienHe.filter((m) => coNoiDung(m.chu)) } : null;
    case "tai-khoan":
      return coNoiDung(b) ? { ...b, noiDung: b.noiDung.filter(coNoiDung) } : null;
    case "doan":
    case "luu-y":
    case "so-lon":
      return coNoiDung(b) ? b : null;
    // Bốn khối dưới: thiếu giá trị chính (số điện thoại, giờ, danh sách của cột) thì nhãn đứng một mình không có nghĩa.
    case "kenh-ho-tro":
      return locDs(b, (m) => coNoiDung(m.giaTri));
    case "o-so":
      return locDs(b, (m) => coNoiDung(m.giaTri));
    case "gio-lam-viec":
      return locDs(b, (m) => coNoiDung(m.gio));
    case "so-sanh":
      return locDs({ ...b, ds: b.ds.map((c) => ({ ...c, ds: c.ds.filter(coNoiDung) })) }, (c) => c.ds.length > 0);
    case "cac-buoc":
    case "luoi-the":
    case "khong-duoc":
    case "moc-thoi-gian":
    case "trang-thai":
    case "thoi-han":
    case "dot-thanh-toan":
      return locDs(b);
  }
}

/** Các mục còn nội dung của trang chính sách: bỏ khối trống, rồi bỏ mục không còn khối nào (kể cả tên mục và dòng ở mục lục). */
export const mucCoNoiDung = (ds: MucChinhSach[]): MucChinhSach[] =>
  ds.flatMap((m) => {
    const khoi = m.khoi.flatMap((b) => locKhoi(b) ?? []);
    return khoi.length ? [{ ...m, khoi }] : [];
  });
