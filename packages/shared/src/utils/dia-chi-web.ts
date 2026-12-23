/*
 * Địa chỉ gốc của web (Thông tin & SEO > Địa chỉ web): dùng cho canonical, sitemap, robots, link chia sẻ.
 * Bản đã xuất bản có thể còn là địa chỉ máy dev (http://localhost:3050): không bao giờ đưa địa chỉ đó ra Google.
 */

/** Máy trong nhà: localhost, tên không có dấu chấm, .local, IP nội bộ (v4, v6). Khách ngoài mạng không mở được. */
const NOI_BO =
  /^([^.:[\]]+|.+\.(localhost|local|internal|lan)|0\.0\.0\.0|127\.[\d.]+|10\.[\d.]+|192\.168\.[\d.]+|169\.254\.[\d.]+|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+|\[(::1?|f[cd][\da-f:]*|fe80:[\da-f:]*|::ffff:[\da-f:.]*)\])$/i;

/** Địa chỉ đang trỏ về máy nội bộ (localhost, IP trong mạng): giai đoạn chạy thử vẫn cho xuất bản, chỉ cảnh báo. */
export function laDiaChiNoiBo(diaChi: string): boolean {
  try {
    return NOI_BO.test(new URL(diaChi.trim()).hostname);
  } catch {
    return false;
  }
}

/** Câu báo vì sao địa chỉ web chưa đưa ra Google được, null là dùng được: phải https, tên miền thật, không có đường dẫn phía sau. */
export function loiUrlGoc(diaChi: string): string | null {
  const v = diaChi.trim();
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return "Địa chỉ web chưa đúng dạng, ví dụ https://ten-mien.vn.";
  }
  if (NOI_BO.test(u.hostname)) return "Địa chỉ web đang là địa chỉ máy nội bộ (localhost, IP trong mạng). Google và khách không mở được. Đổi sang tên miền thật.";
  if (u.protocol !== "https:") return "Địa chỉ web phải bắt đầu bằng https://.";
  if (u.username || u.password || v.replace(/\/$/, "").toLowerCase() !== u.origin) return "Địa chỉ web chỉ gồm https:// và tên miền, không có đường dẫn phía sau.";
  return null;
}

/** Lấy địa chỉ đầu tiên dùng được ngoài mạng. Không có cái nào (máy dev) thì lấy địa chỉ có khai đầu tiên. Bỏ "/" cuối. */
export function chonUrlGoc(...ungVien: (string | null | undefined)[]): string {
  const ds = ungVien.map((x) => (x ?? "").trim().replace(/\/$/, "")).filter(Boolean);
  return ds.find((x) => loiUrlGoc(x) === null) ?? ds[0] ?? "";
}
