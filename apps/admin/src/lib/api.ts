import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import type { KetQua } from "./kieu";
import { MOI_TRANG, type Trang } from "./phan-trang";

/*
 * Trang quản trị (FE) chỉ nói chuyện với backend (BE, apps/api) qua API này, không đọc thẳng MongoDB.
 * Chạy ở máy chủ Next (server component, server action): token đăng nhập nằm trong cookie httpOnly, gửi kèm Bearer.
 * Phản hồi theo khuôn ERP Long Đỗ: `{ data }`, danh sách `{ data, meta }`, lỗi `{ error: { code, message } }`.
 */

export const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:3070").replace(/\/$/, "");
export const COOKIE_PHIEN = "kiosk_qt_phien";
/** Dấu "đang có phiên" cho header web khách đổi nút Đăng nhập thành Quản trị: giá trị "1", JS đọc được, không dùng để xác thực. */
export const COOKIE_DAU = "kiosk_qt_co";

/** Lỗi backend trả về (đã có câu tiếng Việt để hiện cho người dùng). */
export class LoiApi extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "LoiApi";
  }
}

// JSON không có kiểu ngày: chuỗi ISO đầy đủ (có giờ, đuôi Z) đổi lại thành Date. Ngày trơn "2027-01-31" giữ là chuỗi.
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const hoiSinh = (_k: string, v: unknown) => (typeof v === "string" && ISO.test(v) ? new Date(v) : v);

type Tham = Record<string, string | number | boolean | undefined>;

interface TuyChon {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  form?: FormData;
  query?: Tham;
  /** 401, 403 thì ném LoiApi thay vì chuyển về /dang-nhap, /doi-mat-khau (dùng cho chính lệnh đăng nhập: sai mật khẩu phải hiện đúng câu). */
  khongChuyen?: boolean;
}

/** Chờ backend tối đa (mili giây): backend treo thì báo lỗi, trang quản trị không treo theo. */
const CHO_TOI_DA = 20_000;

/** Mã bản ghi ghép vào đường dẫn API: mã hoá, và không nhận rỗng, "." hay ".." (fetch sẽ chuẩn hoá thành endpoint khác). */
export function maDuong(id: string): string {
  if (id === "" || id === "." || id === "..") throw new LoiApi(400, "BAD_REQUEST", "Mã không hợp lệ.");
  return encodeURIComponent(id);
}

async function goi(duong: string, t: TuyChon = {}): Promise<{ data: unknown; meta?: { total: number } }> {
  const token = (await cookies()).get(COOKIE_PHIEN)?.value;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(t.query ?? {})) if (v !== undefined && v !== "") qs.set(k, String(v));
  const url = `${BACKEND_URL}${duong}${qs.size ? `?${qs}` : ""}`;
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  if (t.body !== undefined) headers["content-type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(url, {
      method: t.method ?? (t.body !== undefined || t.form ? "POST" : "GET"),
      headers,
      body: t.form ?? (t.body !== undefined ? JSON.stringify(t.body) : undefined),
      cache: "no-store",
      signal: AbortSignal.timeout(CHO_TOI_DA),
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError") throw new LoiApi(504, "BACKEND_TIMEOUT", "Backend trả lời quá lâu, thử lại sau.");
    throw new LoiApi(503, "BACKEND_DOWN", `Chưa kết nối được backend (${BACKEND_URL}). Chạy "pnpm dev:api" ở thư mục gốc repo.`);
  }
  const chu = await res.text();
  type Than = { data?: unknown; meta?: { total: number }; error?: { code: string; message: string } };
  let json: Than = {};
  try {
    json = chu ? (JSON.parse(chu, hoiSinh) as Than) : {};
  } catch {
    // Không phải JSON (trang lỗi HTML của máy chủ trung gian, 502, 413...): báo theo mã trạng thái.
    throw new LoiApi(res.status, "ERROR", `Máy chủ trả lỗi ${res.status}, thử lại sau.`);
  }
  if (res.status === 401 && !t.khongChuyen) redirect("/dang-nhap");
  // Mật khẩu do người khác đặt (tài khoản mới, vừa đặt lại): backend chỉ cho gọi đăng nhập, đổi mật khẩu tới khi đổi xong.
  if (res.status === 403 && json.error?.code === "PHAI_DOI_MAT_KHAU" && !t.khongChuyen) redirect("/doi-mat-khau");
  if (!res.ok || json.error) throw new LoiApi(res.status, json.error?.code ?? "ERROR", json.error?.message ?? `Backend trả lỗi ${res.status}.`);
  return { data: json.data, meta: json.meta };
}

/** Gọi một API, trả phần `data`. Kiểu T là khuôn backend trả về (khai ở nơi gọi). */
export async function api<T>(duong: string, t: TuyChon = {}): Promise<T> {
  return (await goi(duong, t)).data as T;
}

/** Gọi API danh sách có phân trang: đổi số trang (?trang=) sang limit/offset của backend. */
export async function apiTrang<T>(duong: string, trang: number, query: Tham = {}): Promise<Trang<T>> {
  const kq = await goi(duong, { query: { ...query, limit: MOI_TRANG, offset: (trang - 1) * MOI_TRANG } });
  return { ds: kq.data as T[], tong: kq.meta?.total ?? 0, trang };
}

/**
 * Bọc một server action: lỗi backend thành `{ ok: false, loi }` để hiện cho người dùng;
 * chuyển trang (redirect khi hết phiên) thì cho đi tiếp.
 */
export async function hanhDong(viec: () => Promise<string | void>): Promise<KetQua> {
  try {
    const thongBao = await viec();
    return thongBao ? { ok: true, thongBao } : { ok: true };
  } catch (e) {
    unstable_rethrow(e);
    const loi = e instanceof LoiApi ? e.message : "Có lỗi, thử lại sau.";
    return laSuaNoiKhac(e) ? { ok: false, loi, trung: true } : { ok: false, loi };
  }
}

/** Backend không ghi vì chỗ này vừa được sửa ở nơi khác (tab khác, người khác). */
export const laSuaNoiKhac = (e: unknown) => e instanceof LoiApi && e.code === "DA_SUA_NOI_KHAC";

export type Loi = { ok: false; loi: string; trung?: true };

/** Như hanhDong nhưng trả thêm dữ liệu (số điện thoại, danh sách email, id bản ghi). */
export async function layVe<T extends object>(viec: () => Promise<T>): Promise<({ ok: true } & T) | Loi> {
  try {
    return { ok: true, ...(await viec()) };
  } catch (e) {
    unstable_rethrow(e);
    const loi = e instanceof LoiApi ? e.message : "Có lỗi, thử lại sau.";
    return laSuaNoiKhac(e) ? { ok: false, loi, trung: true } : { ok: false, loi };
  }
}

/** Không có bản ghi (backend trả 404) thì trả null để trang gọi notFound(); lỗi khác ném tiếp. */
export async function hoacNull<T>(viec: Promise<T>): Promise<T | null> {
  try {
    return await viec;
  } catch (e) {
    if (e instanceof LoiApi && e.status === 404) return null;
    throw e;
  }
}
