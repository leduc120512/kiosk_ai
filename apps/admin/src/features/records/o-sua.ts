import { luaChonMa, NHAN_KHOA } from "@kiosk-ai/shared/utils";
import { KHOA_DAI, TEN_KIEU_KHOI } from "./nhan-khoa";

/*
 * Kiểu, class và hàm thuần cho bộ form sửa bản ghi (giải pháp, chính sách, thông tin chung, menu).
 * Bố cục theo form thiết lập của ERP Long Đỗ: nhãn nhỏ đậm vừa trên ô, ô cao 2.25rem, lưới 2 cột;
 * danh sách lặp là bảng sửa tại chỗ (STT, các cột ô nhập, cột thao tác lên/xuống/xoá).
 */

export type GiaTri = string | number | boolean | null | GiaTri[] | { [k: string]: GiaTri };
export type DoiTuong = { [k: string]: GiaTri };

export const laDoiTuong = (x: GiaTri | undefined): x is DoiTuong => !!x && typeof x === "object" && !Array.isArray(x);
export const laNguyenTo = (x: GiaTri | undefined) => typeof x === "string" || typeof x === "number" || typeof x === "boolean";
export const giongNhau = (a: GiaTri | undefined, b: GiaTri | undefined) => JSON.stringify(a) === JSON.stringify(b);

/** Ô một dòng cao 2.25rem; `sua`: khác bản đang chạy thì viền vàng. */
export const oNhap = (sua: boolean) =>
  `h-9 w-full min-w-0 rounded-lg border px-3 text-sm text-ink placeholder:text-ink-3 transition focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none ${sua ? "border-warn-vien bg-warn-nhat" : "border-line bg-the"}`;
/** Ô nhiều dòng. */
export const oDai = (sua: boolean) =>
  `block w-full min-w-0 rounded-lg border px-3 py-2 text-sm leading-relaxed text-ink placeholder:text-ink-3 transition focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none ${sua ? "border-warn-vien bg-warn-nhat" : "border-line bg-the"}`;
/** Nhãn trên ô (như ERP: chữ nhỏ, đậm vừa, màu chữ chính). */
export const NHAN = "mb-1.5 flex items-center gap-1.5 text-[0.8125rem] font-medium text-ink";
/** Nút nhỏ trong cột thao tác. */
export const NUT_DONG =
  "grid h-7 w-7 place-items-center rounded-md text-ink-3 transition hover:bg-soft hover:text-ink disabled:pointer-events-none disabled:opacity-30";

/** Tên cột ngắn trong bảng (nhãn đầy đủ dài quá khi làm đầu cột). */
const NHAN_COT: Record<string, string> = { dangPhatTrien: "Đang phát triển", duongDan: "Đường dẫn", nhan: "Nhãn" };

export const nhanCua = (khoa: string) => NHAN_KHOA[khoa] ?? khoa;
export const nhanCot = (khoa: string) => NHAN_COT[khoa] ?? nhanCua(khoa);

/** Chữ dài thì dùng ô nhiều dòng. */
export const chuDai = (khoa: string, v: string) => KHOA_DAI.test(khoa) || v.length > 55;
/** Ô ảnh (anh, anhNen, anhNho...), kể cả khi đang trống. */
export const laAnh = (khoa: string) => /^anh/.test(khoa);
/** Ảnh bỏ trống được: web tự dùng ảnh thay hoặc nền tối. Ảnh nhỏ của ô chọn nhanh, ảnh chờ video thì chỉ đổi, không xoá. */
export const anhXoaDuoc = (khoa: string) => /^anh(Nen|NenMobile)?$/.test(khoa);

/** Ô chỉ có nghĩa khi ảnh chính đã có: mô tả (alt), bản cho điện thoại. */
const THEO_ANH: Record<string, string> = { moTaAnh: "anh", moTaAnhNen: "anhNen", anhNenMobile: "anhNen" };
/** Ẩn ô đi kèm khi ảnh chính đang trống. `cha`: đối tượng chứa ô đó. Chỉ ẩn trên form, giá trị cũ vẫn giữ trong bản ghi. */
export function anTheoAnh(khoa: string, cha: GiaTri | undefined): boolean {
  const anh = THEO_ANH[khoa];
  return anh !== undefined && !(laDoiTuong(cha) && cha[anh]);
}

/** Ô chiếm cả hàng trong lưới 2 cột: chữ dài, danh sách, nhóm con. */
export function chiemCaHang(khoa: string, v: GiaTri): boolean {
  if (typeof v === "string") return chuDai(khoa, v);
  return Array.isArray(v) || laDoiTuong(v);
}

/** Số dòng ô nhiều dòng theo độ dài chữ (lưới 2 cột rộng chừng 100 chữ một dòng). */
export const soDong = (v: string, toiThieu = 2, moiDong = 100) => Math.min(8, Math.max(toiThieu, Math.ceil(v.length / moiDong)));

/** Giá trị trống cùng khuôn với mẫu (dùng khi thêm dòng mới). Ô mang mã (biểu tượng, màu...) thì theo mẫu, để trống là web không vẽ được. */
export function rongTheoMau(x: GiaTri | undefined): GiaTri {
  if (typeof x === "string") return "";
  if (typeof x === "number") return 0;
  if (typeof x === "boolean") return false;
  if (Array.isArray(x)) return [];
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "kieu" || luaChonMa(k, x) ? v : rongTheoMau(v)]));
  return "";
}

export function layP(o: GiaTri | undefined, duong: string): GiaTri | undefined {
  return duong.split(".").reduce<GiaTri | undefined>((x, k) => (x && typeof x === "object" ? (x as DoiTuong)[k] : undefined), o);
}

export function datP(o: GiaTri, duong: string, v: GiaTri): GiaTri {
  const [dau, ...con] = duong.split(".");
  if (dau === undefined) return v;
  const moi = Array.isArray(o) ? [...o] : { ...(o as DoiTuong) };
  const cu = (moi as DoiTuong)[dau];
  (moi as DoiTuong)[dau] = con.length ? datP(cu ?? {}, con.join("."), v) : v;
  return moi;
}

/**
 * Cách vẽ một danh sách:
 * - "chu": mỗi dòng một ô chữ (bảng một cột);
 * - "phang": mỗi dòng là đối tượng ngắn (tối đa 5 ô chữ ngắn, số, bật tắt): bảng nhiều cột;
 * - "phuc": còn lại (khối chính sách, thẻ có mô tả dài...): mỗi dòng một khối có đầu khối.
 */
export type KieuDanhSach = { loai: "chu" } | { loai: "phang"; cot: string[] } | { loai: "luoi"; soCot: number } | { loai: "phuc" };

/** Một ô của bảng lưới: chữ, số, bật tắt hoặc đối tượng nhỏ (tối đa hai tầng, chỉ giá trị đơn). */
const laOLuoi = (x: GiaTri): boolean =>
  laNguyenTo(x) || (laDoiTuong(x) && Object.values(x).every((y) => laNguyenTo(y) || (laDoiTuong(y) && Object.values(y).every((z) => laNguyenTo(z)))));

export function kieuDanhSach(v: GiaTri[], mau: GiaTri | undefined): KieuDanhSach {
  const ds = v.length ? v : mau !== undefined ? [mau] : [];
  if (!ds.length) return { loai: "phuc" };
  if (ds.every((x) => laNguyenTo(x))) return { loai: "chu" };
  // Danh sách các hàng, mỗi hàng là danh sách ô (vd khối Bảng của chính sách): vẽ thành lưới hàng x cột.
  if (ds.every((x) => Array.isArray(x) && x.every(laOLuoi))) return { loai: "luoi", soCot: Math.max(1, ...ds.map((x) => (Array.isArray(x) ? x.length : 0))) };
  const dau = ds[0];
  if (!laDoiTuong(dau)) return { loai: "phuc" };
  const cot = Object.keys(dau).filter((k) => k !== "kieu");
  const khuon = Object.keys(dau).join("|");
  const deu = ds.every((x) => laDoiTuong(x) && Object.keys(x).join("|") === khuon);
  if (!deu || cot.length > 5) return { loai: "phuc" };
  const ngan = cot.every((k) =>
    ds.every((x) => {
      const o = (x as DoiTuong)[k];
      if (typeof o === "number" || typeof o === "boolean") return true;
      if (typeof o !== "string") return false;
      return o.length <= 70 && !(KHOA_DAI.test(k) && o.length > 40);
    }),
  );
  return ngan ? { loai: "phang", cot } : { loai: "phuc" };
}

const cat = (g: string, n: number) => (g.length > n ? `${g.slice(0, n)}...` : g);

/** Chữ đầu tiên đáng hiện của một đối tượng (tên, tiêu đề, chữ...). */
function chuDau(x: DoiTuong): string {
  for (const k of ["ten", "tieuDe", "nhan", "viec", "nganh", "ngay", "chu", "khi", "so"]) {
    const g = x[k];
    if (typeof g === "string" && g.trim()) return g.replace(/\*\*|\[\[|\]\]/g, "");
  }
  return "";
}

/** Đầu khối của một dòng danh sách "phuc": tên (kiểu khối hoặc chữ đầu) và dòng xem trước mờ. */
export function tenDong(x: GiaTri, i: number): { ten: string; phu?: string } {
  if (Array.isArray(x)) return { ten: `Hàng ${i + 1}` };
  if (laDoiTuong(x)) {
    const dau = chuDau(x);
    if (typeof x.kieu === "string") return { ten: TEN_KIEU_KHOI[x.kieu] ?? x.kieu, phu: dau ? cat(dau, 90) : undefined };
    if (dau) return { ten: cat(dau, 80) };
  }
  return { ten: `Dòng ${i + 1}` };
}
