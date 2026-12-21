import { nenGiamChuyenDong } from "@/lib/chuyen-dong";

/** Id dùng chung giữa nút nổi (CtaNoi), khung trợ lý và phần nội dung tải sau. */
export const ID_NUT_TRO_LY = "nut-tro-ly";
export const ID_KHUNG_TRO_LY = "tro-ly-kiosk";
export const ID_O_NHAP = "o-hoi-tro-ly";
export const ID_TEN = "tro-ly-ten";

/** Máy có chuột: mở khung thì focus ô nhập. Màn cảm ứng không focus ô nhập, tránh bật bàn phím ảo khi chưa cần. */
export const coChuot = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
/** Theo công tắc chung CO_CHUYEN_DONG (lib/chuyen-dong), không đọc thẳng cài đặt của máy. */
export const giamChuyenDong = nenGiamChuyenDong;
export const laMobile = () => window.matchMedia("(max-width: 39.99rem)").matches;
