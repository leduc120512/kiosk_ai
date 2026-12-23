import { laSoDienThoai } from "./kiem-tra";

/*
 * Chống spam cho form công khai (liên hệ, popup, trợ lý để số, nhận tin, ứng tuyển), làm theo ERP Long Đỗ:
 * giới hạn lượt theo IP (mặc định 30 lần mỗi phút), cổng nhạy cảm giới hạn riêng chặt hơn, quá thì 429 với câu báo thân thiện.
 * Thêm hai lớp cho web công khai: ô bẫy bot (ô ẩn người thật không thấy) và thời gian điền form tối thiểu.
 * File này chỉ có luật, hàm thuần; máy chủ đếm lượt, ghi nhật ký.
 */

/** Tên ô bẫy: ẩn với người thật (không tab tới, không đọc màn hình), bot điền vào là lộ. */
export const O_BAY = "website";
/** Mốc mở form (ms, Date.now()) gửi kèm để biết điền nhanh bất thường. */
export const O_MO_FORM = "_moLuc";
/** Người thật không điền xong form dưới chừng này. */
export const DIEN_NHANH_NHAT_MS = 3000;

export const THONG_BAO_QUA_NHANH = "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.";

export interface LuatLuot {
  /** Số lượt tối đa trong cửa sổ. */
  toiDa: number;
  cuaSoGiay: number;
}

/** Giới hạn lượt. `chung` như ERP Long Đỗ (30 lần mỗi phút mỗi IP); các cổng gửi dữ liệu chặt hơn. */
export const LUAT_LUOT = {
  chung: { toiDa: 30, cuaSoGiay: 60 },
  "lien-he": { toiDa: 5, cuaSoGiay: 600 },
  "nhan-tin": { toiDa: 5, cuaSoGiay: 600 },
  "ho-so": { toiDa: 3, cuaSoGiay: 600 },
  /** Đăng nhập trang quản trị sai mật khẩu, đếm theo từng tài khoản. */
  "dang-nhap-sai": { toiDa: 10, cuaSoGiay: 900 },
} as const satisfies Record<string, LuatLuot>;

export type CongGioiHan = keyof typeof LUAT_LUOT;

/** Một số điện thoại gửi quá chừng này yêu cầu trong 24 giờ thì gộp vào yêu cầu cũ, không tạo thêm. */
export const SDT_TOI_DA_24H = 3;

/** Bot không? Trả lý do (để đếm), null là người thật. Thiếu mốc mở form thì cho qua (trình duyệt cũ, tắt JS). */
export function dauHieuBot(dauVao: Record<string, unknown>, bayGio: number): string | null {
  const bay = dauVao[O_BAY];
  if (typeof bay === "string" && bay.trim()) return "o-bay";
  const mo = Number(dauVao[O_MO_FORM]);
  if (Number.isFinite(mo) && mo > 0) {
    const da = bayGio - mo;
    if (da >= 0 && da < DIEN_NHANH_NHAT_MS) return "dien-qua-nhanh";
  }
  return null;
}

/** Chỉ có chữ số và dấu ngăn, không có chữ nào. */
const CHI_SO = /^[\d\s.,+()/-]+$/;
const MAU_LINK = /https?:\/\/|www\.|\.(?:ru|cn|xyz|top|click)\b/gi;

/**
 * Nội dung trông như rác (vẫn lưu để không mất khách thật, nhưng vào trạng thái "Rác" thay vì "Mới").
 * Trả lý do ngắn, hiện trong lịch sử yêu cầu.
 */
export function dauHieuRac(d: { hoTen: string; soDienThoai?: string; congTy?: string; moTa?: string }): string | null {
  if ((d.hoTen.match(MAU_LINK) ?? []).length || (d.congTy?.match(MAU_LINK) ?? []).length) return "có đường link trong tên, công ty";
  if ((d.moTa?.match(MAU_LINK) ?? []).length > 2) return "mô tả có nhiều đường link";
  if (/\d{4,}/.test(d.hoTen)) return "tên có dãy số";
  if (!/\p{L}/u.test(d.hoTen)) return "tên không có chữ";
  if (d.congTy && CHI_SO.test(d.congTy)) return "tên công ty chỉ có số";
  // Khách hay ghi thêm một số điện thoại vào ô nhu cầu: đó không phải rác.
  if (d.moTa && CHI_SO.test(d.moTa) && !laSoDienThoai(d.moTa.replace(/[\s.-]/g, ""))) return "nhu cầu chỉ có số";
  if (/^(\+?84|0)?(\d)\2{7,}$/.test(d.soDienThoai ?? "")) return "số điện thoại lặp một chữ số";
  if (/^(\S)\1{2,}$/iu.test(d.hoTen.replace(/\s/g, ""))) return "tên lặp một ký tự";
  // Dấu chấm, gạch ngang kéo dài là cách viết bình thường, chỉ xét chữ và số.
  if (/([\p{L}\d])\1{4,}/iu.test(`${d.hoTen} ${d.congTy ?? ""} ${d.moTa ?? ""}`)) return "lặp một ký tự nhiều lần";
  if (/[\u0400-\u04FF\u4E00-\u9FFF]/u.test(`${d.hoTen} ${d.moTa ?? ""}`)) return "chữ Nga, chữ Hán (không phải khách Việt)";
  return null;
}

/** Che phần cuối IP khi ghi nhật ký (IP là dữ liệu cá nhân): 113.161.5.20 → 113.161.5.x. */
export function cheIp(ip: string): string {
  if (ip.includes(".")) return ip.replace(/\.\d+$/, ".x");
  if (ip.includes(":")) return ip.split(":").slice(0, 3).join(":") + ":x";
  return "không rõ";
}

/** Đường dẫn trang khách đang xem lúc gửi: chỉ nhận đường dẫn nội bộ ngắn, sai thì "/". */
export function chuanHoaTrang(v: unknown): string {
  return typeof v === "string" && /^\/[\w\-/#?=&.%]{0,200}$/.test(v) ? v : "/";
}
