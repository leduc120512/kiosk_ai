import type { GiaiPhap, Video } from "../types";

/*
 * Khung hình bên cạnh chữ của từng giải pháp (trang Giải pháp, trang chi tiết): chữ có hình động, video tự phát hoặc ảnh.
 * Dùng chung cho backend (chuẩn hoá, kiểm trước khi lưu), quản trị (form) và web.
 */

export const LOAI_KHUNG = { chu: "Chữ", video: "Video", anh: "Ảnh" } as const;

/** Tiền tố đường dẫn video tải lên ở quản trị (`/kho-video/ten.mp4`), backend phát ở `<cổng công khai>/video/...`. */
export const TIEN_TO_KHO_VIDEO = "/kho-video/";
export const VIDEO_TOI_DA = 20 * 1024 * 1024;
/** Video gửi lên từng phần: mỗi phần nằm dưới giới hạn 1 MB của backend và server action. */
export const CO_PHAN_VIDEO = 768 * 1024;

const TEP_VIDEO = /^\/(?:video|kho-video)\/[a-z0-9-]+\.mp4$/;
const MA_YOUTUBE = /^[\w-]{11}$/;

/** Mã video từ link YouTube (watch, youtu.be, shorts, embed, live). Không nhận ra thì trả nguyên chuỗi đã bỏ khoảng trắng. */
export function maYoutube(chu: string): string {
  const v = chu.trim();
  return /(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})(?![\w-])/.exec(v)?.[1] ?? v;
}

type VideoDu = Required<Video>;
/** Giải pháp đủ mọi ô của phần khung hình, để form quản trị luôn có ô mà sửa. */
export type GiaiPhapDu = GiaiPhap & { loaiKhung: keyof typeof LOAI_KHUNG; anh: string; moTaAnh: string; video: VideoDu };

/** Điền các ô còn thiếu (bản ghi lưu từ trước khi có lựa chọn này). Bản đã đủ ô thì giữ nguyên cả thứ tự khoá. */
export function duGiaiPhap(g: GiaiPhap): GiaiPhapDu {
  const video: VideoDu = { ten: g.ten, tep: "", youtube: "", anhBia: "", thoiLuong: 0, ghiChu: "", ...g.video };
  return { loaiKhung: "chu", anh: "", moTaAnh: "", ...g, video };
}

/** Video dùng được trên web: có nguồn phát và có ảnh chờ. */
export const videoDungDuoc = (v: Video | undefined): v is Video => !!v && !!(v.tep || v.youtube) && !!v.anhBia;

/** Sai định dạng: chặn ngay lúc lưu nháp. */
export function loiDangVideo(g: GiaiPhapDu): string | null {
  const v = g.video;
  if (v.tep && !TEP_VIDEO.test(v.tep)) return "Tệp video không hợp lệ. Tải video lên hoặc chọn video đã có.";
  if (v.youtube && !MA_YOUTUBE.test(v.youtube)) return "Link YouTube chưa đúng. Dán link của một video, vd https://youtu.be/abcdefghijk.";
  if (!Number.isFinite(v.thoiLuong) || v.thoiLuong < 0) return "Thời lượng video chưa đúng.";
  return null;
}

/** Còn thiếu gì để lên web được: chặn lúc xuất bản, lưu nháp dở dang vẫn được. */
export function loiThieuKhung(g: GiaiPhapDu): string | null {
  const v = g.video;
  const coNguon = !!(v.tep || v.youtube);
  if (g.loaiKhung === "video" && !coNguon) return "Khung hình đang chọn Video nhưng chưa có video. Tải video lên hoặc dán link YouTube.";
  if (coNguon && !v.anhBia) return "Video cần ảnh hiện trước khi phát.";
  if (coNguon && !v.ten.trim()) return "Video cần tên.";
  if (g.loaiKhung === "anh" && !g.anh) return "Khung hình đang chọn Ảnh nhưng chưa có ảnh.";
  if (g.loaiKhung === "anh" && !g.moTaAnh.trim()) return "Ảnh trong khung cần mô tả (alt) cho Google và người khiếm thị.";
  return null;
}
