import path from "node:path";
import { TIEN_TO_KHO_ANH } from "@kiosk-ai/shared/utils";
import { env } from "../../config/env.js";
import anhWeb from "../../../data/anh-web.json" with { type: "json" };

/*
 * Ảnh của web có hai nguồn, backend KHÔNG đọc ghi thư mục của web:
 * - Ảnh giao diện `/images/...`: nằm trong code web (apps/web/public/images, theo git), web tự phát. Backend chỉ biết danh sách
 *   qua data/anh-web.json (sinh bằng `pnpm --filter @kiosk-ai/api ke-web`), để thư viện ảnh hiện và nạp vào web_anh.
 * - Ảnh tải lên ở quản trị `/kho-anh/...`: lưu ở kho riêng của backend (ANH_DIR, mặc định storage/anh), phát công khai
 *   ở GET /website/cong/anh/... Web, quản trị đổi tiền tố `/kho-anh/` sang địa chỉ đó. Web chạy ở máy khác (Vercel) vẫn hiện được.
 */

/** Đường dẫn một ảnh trong thư viện: ảnh giao diện /images/....webp hoặc ảnh tải lên /kho-anh/....webp (không "..", ký tự lạ). */
export const DUONG_ANH_HOP_LE = /^\/(?:images|kho-anh)\/[\w/-]+\.webp$/;

/** Thư mục kho ảnh tải lên. Không nằm trong thư mục web, không commit (storage/ trong .gitignore). */
export const THU_MUC_KHO_ANH = path.resolve(env.ANH_DIR || "storage/anh");

/** Tệp thật trong kho của một đường dẫn `/kho-anh/...webp`. Null nếu sai khuôn hoặc ra ngoài kho. */
export function tepTrongKho(duong: string): string | null {
  if (!duong.startsWith(TIEN_TO_KHO_ANH) || !/^[\w/.-]+\.webp$/.test(duong) || duong.includes("..")) return null;
  const tep = path.resolve(THU_MUC_KHO_ANH, "." + path.posix.normalize("/" + duong.slice(TIEN_TO_KHO_ANH.length)));
  return tep.startsWith(THU_MUC_KHO_ANH + path.sep) ? tep : null;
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

/** Đường dẫn ảnh code web dùng thẳng (không sửa được ở quản trị, không cho xoá). */
export const ANH_TRONG_CODE: ReadonlySet<string> = new Set(anhWeb.dungTrongCode);
