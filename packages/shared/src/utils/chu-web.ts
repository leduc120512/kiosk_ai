/**
 * Kiểm chữ sửa trong quản trị trước khi lưu, xuất bản. Quy ước viết trong ô chữ:
 * - `**chữ**`: phần tô màu trong tiêu đề. Dấu `**` phải đủ cặp.
 * - `{…}`: chỗ web tự điền số liệu. Phải giữ đủ số chỗ như bản gốc.
 * - `[[chữ]]`: số liệu tạm chờ chốt (web tô vàng).
 */
const dem = (chu: string, mau: RegExp) => (chu.match(mau) ?? []).length;

/** Câu báo lỗi, hoặc null nếu chữ mới dùng được. `goc` là chữ gốc trong code. */
export function loiChuWeb(goc: string, moi: string): string | null {
  const choDien = dem(goc, /\{…\}/g);
  if (dem(moi, /\{…\}/g) !== choDien) return `Phải giữ nguyên ${choDien} chỗ {…} (web tự điền số liệu vào đó).`;
  if (dem(moi, /\*\*/g) % 2 !== 0) return "Dấu ** phải đi thành cặp: **chữ tô màu**.";
  if (dem(moi, /\[\[/g) !== dem(moi, /\]\]/g)) return "Dấu [[ ]] phải đi thành cặp: [[chữ chờ chốt]].";
  if (!moi.trim()) return "Không để trống: chữ này đang hiện trên web.";
  return null;
}

/** Số chỗ còn chờ chốt `[[...]]` trong một giá trị bất kỳ (chuỗi, mảng, đối tượng). */
export function demChoChot(giaTri: unknown): number {
  return dem(JSON.stringify(giaTri) ?? "", /\[\[/g);
}

/**
 * Giá trị mới có cùng khuôn với mẫu không (cùng khoá, cùng kiểu từng ô; phần tử mảng theo phần tử cùng vị trí, dòng thêm mới theo phần tử đầu).
 * Dùng khi lưu giải pháp, chính sách sửa trong quản trị: không cho lưu dữ liệu sai kiểu làm vỡ trang.
 * Trả đường dẫn ô sai đầu tiên, hoặc null.
 */
export function saiKhuon(moi: unknown, mau: unknown, duong = ""): string | null {
  if (mau === undefined || mau === null) return null;
  if (Array.isArray(mau)) {
    if (!Array.isArray(moi)) return duong || "(gốc)";
    for (let i = 0; i < moi.length; i++) {
      // So với phần tử cùng vị trí của mẫu (hàng bảng có ô khác kiểu nhau); dòng mới thêm thì so với phần tử đầu.
      const mauPhanTu: unknown = i < mau.length ? mau[i] : mau[0];
      const loi = saiKhuon(moi[i], mauPhanTu, `${duong}[${i + 1}]`);
      if (loi) return loi;
    }
    return null;
  }
  if (typeof mau === "object") {
    if (typeof moi !== "object" || moi === null || Array.isArray(moi)) return duong || "(gốc)";
    const m = mau as Record<string, unknown>;
    const v = moi as Record<string, unknown>;
    for (const k of Object.keys(m)) {
      if (!(k in v)) return `${duong}.${k}`.replace(/^\./, "");
      const loi = saiKhuon(v[k], m[k], `${duong}.${k}`.replace(/^\./, ""));
      if (loi) return loi;
    }
    return null;
  }
  return typeof moi === typeof mau ? null : duong || "(gốc)";
}
