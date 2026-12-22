import { Binary, MongoServerError } from "mongodb";
import { TIEN_TO_KHO_ANH } from "@kiosk-ai/shared/utils";
import { bang } from "./bang.js";
import anhWeb from "../../../data/anh-web.json" with { type: "json" };

/*
 * Ảnh của web có hai nguồn, backend KHÔNG đọc ghi thư mục của web:
 * - Ảnh giao diện `/images/...`: nằm trong code web (apps/web/public/images, theo git), web tự phát. Backend chỉ biết danh sách
 *   qua data/anh-web.json (sinh bằng `pnpm --filter @kiosk-ai/api ke-web`), để thư viện ảnh hiện và nạp vào web_anh.
 * - Ảnh tải lên ở quản trị `/kho-anh/...`: tệp lưu ngay trong MongoDB (bảng web_kho_anh), phát công khai ở
 *   GET /website/cong/anh/... Web, quản trị đổi tiền tố `/kho-anh/` sang địa chỉ đó. Không ghi ổ đĩa nên backend chạy ở máy
 *   không giữ ổ đĩa (Render gói miễn phí làm mới ổ mỗi lần khởi động lại) vẫn không mất ảnh; sao lưu MongoDB là đủ.
 */

/** Đường dẫn một ảnh trong thư viện: ảnh giao diện /images/....webp hoặc ảnh tải lên /kho-anh/....webp (không "..", ký tự lạ). */
export const DUONG_ANH_HOP_LE = /^\/(?:images|kho-anh)\/[\w/-]+\.webp$/;

/** Tệp một ảnh tải lên trong bảng web_kho_anh. Thông tin ảnh (tên, alt, kích thước) ở web_anh, cùng `_id`. */
export interface TepAnhLuu {
  /** Đường dẫn `/kho-anh/<thư mục>/<tên>.webp`. */
  _id: string;
  du: Binary;
  luc: Date;
}

/** Đường dẫn `/kho-anh/...webp` đúng khuôn: các đoạn chỉ chữ, số, gạch, không "..", không đoạn rỗng. */
export function laDuongKhoAnh(duong: string): boolean {
  return duong.startsWith(TIEN_TO_KHO_ANH) && /^(?:[\w-]+\/)*[\w-]+\.webp$/.test(duong.slice(TIEN_TO_KHO_ANH.length));
}

/** Ghi tệp ảnh vào kho. Không bao giờ ghi đè: đường dẫn đã có thì trả false (kể cả hai lần tải cùng lúc, nhờ `_id` duy nhất). */
export async function ghiTepAnh(duong: string, du: Buffer): Promise<boolean> {
  if (!laDuongKhoAnh(duong)) throw new Error("Đường dẫn ảnh không hợp lệ");
  try {
    await bang().khoAnh.insertOne({ _id: duong, du: new Binary(du), luc: new Date() });
    return true;
  } catch (e) {
    if (e instanceof MongoServerError && e.code === 11000) return false;
    throw e;
  }
}

/** Đọc tệp ảnh trong kho. Null nếu đường dẫn sai khuôn hoặc không có tệp. */
export async function docTepKhoAnh(duong: string): Promise<Buffer | null> {
  if (!laDuongKhoAnh(duong)) return null;
  const t = await bang().khoAnh.findOne({ _id: duong });
  return t ? Buffer.from(t.du.buffer.subarray(0, t.du.position)) : null;
}

export interface TepAnhGiaoDien {
  duong: string;
  ten: string;
  thuMuc: string;
  rong: number;
  cao: number;
  kb: number;
}

/** Ảnh giao diện trong code web (lúc chạy ke-web gần nhất). */
export const ANH_GIAO_DIEN: TepAnhGiaoDien[] = anhWeb.anh;

/** Ảnh code web dùng thẳng và các trang có nó (không sửa được ở quản trị, không cho xoá). `url` có thể còn "[slug]". */
export const ANH_TRONG_CODE: ReadonlyMap<string, { ten: string; url: string }[]> = new Map(Object.entries(anhWeb.trongCode));
