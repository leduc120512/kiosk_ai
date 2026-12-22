/**
 * Kiểm chữ sửa trong quản trị trước khi lưu, xuất bản. Quy ước viết trong ô chữ:
 * - `**chữ**`: phần tô màu trong tiêu đề. Dấu `**` phải đủ cặp.
 * - `{…}`: chỗ web tự điền số liệu. Phải giữ đủ số chỗ như bản gốc.
 * - `[[chữ]]`: số liệu tạm chờ chốt (web tô vàng).
 */
const dem = (chu: string, mau: RegExp) => (chu.match(mau) ?? []).length;

/** Từ dài hơn chừng này mà không có dấu cách thì không xuống dòng được, đẩy vỡ khung trên web. */
const TU_DAI_NHAT = 50;
const soKyTu = (chu: string) => [...chu].length;

/** Câu báo khi có một từ quá dài, hoặc null. */
export function loiTuDai(chu: string): string | null {
  const dai = Math.max(...chu.split(/\s+/).map(soKyTu));
  return dai > TU_DAI_NHAT ? `Có đoạn ${dai} ký tự viết liền, web không xuống dòng được. Thêm dấu cách (tối đa ${TU_DAI_NHAT} ký tự liền).` : null;
}

/** Độ dài riêng của ô SEO (theo nhãn bản kê): rộng hơn mức nên dùng, chỉ chặn chữ quá dài hẳn. */
const TOI_DA_SEO: Record<string, number> = { "Tiêu đề trên Google": 120, "Mô tả trên Google": 320 };

/** Số ký tự tối đa của một ô chữ: 2,5 lần chữ gốc (chỗ đó trên web vẽ vừa chừng ấy), ít nhất 60. Chữ đang chạy đã dài hơn thì giữ được. */
export function toiDaChu(goc: string, { nhan = "", dangChay = "" }: { nhan?: string; dangChay?: string } = {}): number {
  return Math.max(TOI_DA_SEO[nhan] ?? Math.max(60, Math.ceil(soKyTu(goc) / 4) * 10), soKyTu(dangChay));
}

/** Câu báo lỗi, hoặc null nếu chữ mới dùng được. `goc` là chữ gốc trong code; `nhan` là nhãn bản kê, `dangChay` là chữ đang trên web (để tính độ dài tối đa). */
export function loiChuWeb(goc: string, moi: string, o: { nhan?: string; dangChay?: string } = {}): string | null {
  const choDien = dem(goc, /\{…\}/g);
  if (dem(moi, /\{…\}/g) !== choDien) return `Phải giữ nguyên ${choDien} chỗ {…} (web tự điền số liệu vào đó).`;
  if (dem(moi, /\*\*/g) % 2 !== 0) return "Dấu ** phải đi thành cặp: **chữ tô màu**.";
  if (dem(moi, /\[\[/g) !== dem(moi, /\]\]/g)) return "Dấu [[ ]] phải đi thành cặp: [[chữ chờ chốt]].";
  if (!moi.trim()) return "Không để trống: chữ này đang hiện trên web.";
  const toiDa = toiDaChu(goc, o);
  if (soKyTu(moi) > toiDa) return `Dài ${soKyTu(moi)} ký tự, chỗ này tối đa ${toiDa}.`;
  return moi === o.dangChay ? null : loiTuDai(moi);
}

/* ---------- Danh sách lặp ---------- */

/** Danh sách lặp trên web phải còn ít nhất một mục (rỗng thì web trống cả khối) và không quá chừng này. */
export const DS_TOI_DA = 30;

const COT_DAI = new Set(["dap", "moTa", "chiTiet", "moTaAnh"]);
const toiDaCot = (k: string, nhieuDong: boolean) => (nhieuDong ? 1000 : COT_DAI.has(k) ? 400 : 120);

/** Câu báo lỗi của cả danh sách lặp, hoặc null nếu dùng được. */
export function loiDanhSach(ds: { cot: { k: string; nhan: string }[]; cotNhieuDong: string[] }, dong: Record<string, string>[]): string | null {
  if (!dong.length) return "Danh sách phải còn ít nhất 1 mục, xoá hết thì web trống cả khối này.";
  if (dong.length > DS_TOI_DA) return `Danh sách tối đa ${DS_TOI_DA} mục, đang có ${dong.length}.`;
  for (const [i, r] of dong.entries()) {
    if (ds.cot.every((c) => !(r[c.k] ?? "").trim())) return `Mục ${i + 1} đang trống hết. Điền hoặc xoá mục đó.`;
    for (const c of ds.cot) {
      const chu = r[c.k] ?? "";
      const toiDa = toiDaCot(c.k, ds.cotNhieuDong.includes(c.k));
      if (soKyTu(chu) > toiDa) return `Mục ${i + 1}, ${c.nhan}: dài ${soKyTu(chu)} ký tự, tối đa ${toiDa}.`;
      const loi = loiTuDai(chu);
      if (loi) return `Mục ${i + 1}, ${c.nhan}: ${loi}`;
    }
  }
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
