import { z } from "zod";
import { AppError } from "../../lib/http.js";

/*
 * Hai nơi (tab khác, người khác) cùng sửa một bản ghi: nơi lưu sau không được âm thầm đè lên nơi lưu trước.
 * Form gửi kèm `nen` là lần sửa cuối của bản nó đang mở (suaLuc dạng ISO, rỗng nếu chưa ai sửa). Không gửi `nen` là người dùng
 * đã được hỏi và chọn lưu đè.
 */

export const nenSchema = z.string().max(40).optional();

/** Chỗ này đã đổi kể từ lúc người dùng bắt đầu sửa: không ghi, để họ xem rồi chọn. */
export const suaNoiKhac = (cai: string, ai: string | undefined) => new AppError(409, "DA_SUA_NOI_KHAC", `${cai} vừa được sửa ở nơi khác${ai ? ` (${ai})` : ""}, chưa lưu để khỏi đè lên.`);

type LanSua = { suaLuc?: Date; suaBoi?: string };

export function kiemNen(cai: string, cu: LanSua, nen: string | undefined): void {
  if (nen !== undefined && nen !== (cu.suaLuc?.toISOString() ?? "")) throw suaNoiKhac(cai, cu.suaBoi);
}

/** Điều kiện ghi: bản ghi còn đúng như lúc đọc (hai lần lưu cùng một lúc thì lần sau không khớp). */
export const conNguyen = (cu: LanSua) => (cu.suaLuc ? { suaLuc: cu.suaLuc } : { suaLuc: { $exists: false } });
