import type { ChoSua, NhatKy } from "@kiosk-ai/shared/types";
import { bang } from "./bang.js";
import { idNguoi } from "./nguoi-thao-tac.js";

/**
 * Ghi một dòng nhật ký (ai làm gì, lúc nào). Mọi thao tác sửa trong quản trị đều ghi.
 * Gộp vào ERP thì đổi thân hàm sang recordAudit của ERP, nơi gọi giữ nguyên.
 */
export async function ghiNhatKy(ai: string, viec: string, chiTiet?: ChoSua[], banCu?: NhatKy["banCu"]): Promise<void> {
  const aiId = idNguoi();
  await bang().nhatKy.insertOne({ ai, ...(aiId ? { aiId } : {}), viec, luc: new Date(), ...(chiTiet?.length ? { chiTiet } : {}), ...(banCu ? { banCu } : {}) });
}
