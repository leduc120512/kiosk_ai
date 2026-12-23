import type { Binary } from "mongodb";
import { CO_PHAN_VIDEO, TIEN_TO_KHO_VIDEO } from "@kiosk-ai/shared/utils";
import { bang } from "./bang.js";

/*
 * Video tải lên ở quản trị, lưu trong MongoDB như kho ảnh (backend không ghi ổ đĩa). Một bản ghi MongoDB tối đa 16 MB nên tệp cắt
 * thành từng phần CO_PHAN_VIDEO; phát lại chỉ đọc đúng các phần trình duyệt xin (Range), không nạp cả tệp vào bộ nhớ.
 */

export interface VideoLuu {
  /** Đường dẫn `/kho-video/<tên>.mp4`. Tải trùng tên thì thêm số, không bao giờ ghi đè. */
  _id: string;
  ten: string;
  kichThuoc: number;
  coPhan: number;
  /** Đã nhận đủ các phần. Chưa đủ thì không phát, không hiện để chọn. */
  xong: boolean;
  luc: Date;
}

export interface PhanVideoLuu {
  /** `<đường dẫn>#<số thứ tự 4 chữ số>`. */
  _id: string;
  du: Binary;
  dai: number;
}

export const laDuongKhoVideo = (duong: string): boolean => duong.startsWith(TIEN_TO_KHO_VIDEO) && /^[a-z0-9-]+\.mp4$/.test(duong.slice(TIEN_TO_KHO_VIDEO.length));

export const idPhan = (duong: string, i: number) => `${duong}#${String(i).padStart(4, "0")}`;
export const soPhan = (v: Pick<VideoLuu, "kichThuoc" | "coPhan">) => Math.ceil(v.kichThuoc / v.coPhan);
export const dsIdPhan = (v: VideoLuu) => Array.from({ length: soPhan(v) }, (_, i) => idPhan(v._id, i));
/** Độ dài đúng của phần thứ `i` (phần cuối ngắn hơn). */
export const daiPhan = (v: VideoLuu, i: number) => Math.min(v.coPhan, v.kichThuoc - i * v.coPhan);
export const CO_PHAN = CO_PHAN_VIDEO;

export async function docPhan(duong: string, i: number): Promise<Buffer | null> {
  const p = await bang().khoVideoPhan.findOne({ _id: idPhan(duong, i) });
  return p ? Buffer.from(p.du.buffer.subarray(0, p.du.position)) : null;
}

/** Đọc lần lượt các byte từ `dau` tới `cuoi` (tính cả `cuoi`). */
export async function* docKhoang(v: VideoLuu, dau: number, cuoi: number): AsyncGenerator<Buffer> {
  for (let i = Math.floor(dau / v.coPhan); i * v.coPhan <= cuoi; i++) {
    const b = await docPhan(v._id, i);
    if (!b) throw new Error(`Thiếu phần ${i} của video ${v._id}`);
    const goc = i * v.coPhan;
    yield b.subarray(Math.max(0, dau - goc), Math.min(b.length, cuoi - goc + 1));
  }
}

/** Đọc header Range một khoảng. null: không có hoặc không hiểu (trả cả tệp); "sai": ngoài tệp (416). */
export function docRange(h: string | undefined, kichThuoc: number): { dau: number; cuoi: number } | "sai" | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(h?.trim() ?? "");
  if (!m || (!m[1] && !m[2])) return null;
  const dau = m[1] ? Number(m[1]) : Math.max(0, kichThuoc - Number(m[2]));
  const cuoi = m[1] && m[2] ? Math.min(Number(m[2]), kichThuoc - 1) : kichThuoc - 1;
  return dau >= kichThuoc || dau > cuoi ? "sai" : { dau, cuoi };
}
