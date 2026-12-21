import { bang } from "../db/collections.js";

/**
 * Ghi một dòng nhật ký (ai làm gì, lúc nào). Mọi thao tác sửa trong quản trị đều ghi.
 * Gộp vào ERP thì đổi thân hàm sang recordAudit của ERP, nơi gọi giữ nguyên.
 */
export async function ghiNhatKy(ai: string, viec: string): Promise<void> {
  await bang().nhatKy.insertOne({ ai, viec, luc: new Date() });
}
