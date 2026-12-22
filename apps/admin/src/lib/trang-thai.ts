import type { KHOA_BIEU_TUONG } from "@kiosk-ai/shared/utils";
import type { NguonYeuCau, TrangThaiBai, TrangThaiHoSo, TrangThaiNhanTin, TrangThaiViTri, TrangThaiYeuCau } from "./kieu";

/** Tên, màu nhãn của từng trạng thái (giống bản xem trước, chỉ dùng token màu). */
export interface NhanTrangThai {
  ten: string;
  cls: string;
}

const TIM = "bg-brand-nhat text-brand-chu";
const XAM = "bg-soft text-ink-2";
const VANG = "bg-warn-nhat text-warn";
const XANH = "bg-ok-nhat text-ok";
const DO = "bg-loi-nhat text-loi";

export const TT_YEU_CAU: Record<TrangThaiYeuCau, NhanTrangThai> = {
  moi: { ten: "Mới", cls: TIM },
  "da-lien-he": { ten: "Đã liên hệ", cls: XAM },
  "dang-tu-van": { ten: "Đang tư vấn", cls: VANG },
  "da-bao-gia": { ten: "Đã báo giá", cls: "bg-violet-nhat text-violet" },
  "thanh-cong": { ten: "Thành công", cls: XANH },
  "khong-phu-hop": { ten: "Không phù hợp", cls: DO },
  rac: { ten: "Rác", cls: "bg-soft text-ink-3" },
};

export const NGUON_YEU_CAU: Record<NguonYeuCau, string> = {
  "form-lien-he": "Form liên hệ",
  "popup-lien-he": "Popup liên hệ",
  "tro-ly": "Trợ lý AI",
};

export const TT_NHAN_TIN: Record<TrangThaiNhanTin, NhanTrangThai> = {
  "cho-xac-nhan": { ten: "Chờ xác nhận", cls: VANG },
  "dang-nhan": { ten: "Đang nhận", cls: XANH },
  "da-huy": { ten: "Đã huỷ", cls: XAM },
};

export const TT_VI_TRI: Record<TrangThaiViTri, NhanTrangThai> = {
  "dang-tuyen": { ten: "Đang tuyển", cls: XANH },
  "tam-dung": { ten: "Tạm dừng", cls: VANG },
  "da-dong": { ten: "Đã đóng", cls: XAM },
};

export const TT_HO_SO: Record<TrangThaiHoSo, NhanTrangThai> = {
  moi: { ten: "Mới", cls: TIM },
  "da-xem": { ten: "Đã xem", cls: XAM },
  "phong-van": { ten: "Hẹn phỏng vấn", cls: VANG },
  dat: { ten: "Đạt", cls: XANH },
  "khong-dat": { ten: "Không đạt", cls: DO },
};

/** Ngày phỏng vấn lưu dạng YYYY-MM-DD, hiện dạng dd/mm/yyyy. */
export const ngayPhongVan = (ngay: string) => (/^\d{4}-\d{2}-\d{2}$/.test(ngay) ? ngay.split("-").reverse().join("/") : ngay);

/** Số đầy đủ, tách nhóm cho dễ đọc: 0912 345 678. */
export const soDep = (so: string) => so.replace(/^(\d{4})(\d{3})(\d+)$/, "$1 $2 $3");

export const laTrangThai = <K extends string>(bangTen: Record<K, unknown>, v: unknown): v is K => typeof v === "string" && Object.hasOwn(bangTen, v);

export const TT_BAI: Record<TrangThaiBai, NhanTrangThai> = {
  "da-dang": { ten: "Đã xuất bản", cls: XANH },
  nhap: { ten: "Bản nháp", cls: TIM },
  an: { ten: "Đã ẩn", cls: XAM },
  "da-xoa": { ten: "Đã xoá", cls: DO },
};

// Hằng số, hàm dùng chung với backend: ở gói shared.
export { CHU_DE_BAI, chuTim, KHOA_BIEU_TUONG, MAU_BIA, PHONG_BAN_THEO_NHU_CAU, taoSlug } from "@kiosk-ai/shared/utils";

/** Tên tiếng Việt của biểu tượng trong ô chọn (khoá trong dữ liệu là chữ không dấu). */
export const TEN_BIEU_TUONG: Record<(typeof KHOA_BIEU_TUONG)[number], string> = {
  benhvien: "Bệnh viện", nganhang: "Ngân hàng", hanhchinh: "Hành chính", banle: "Bán lẻ", giaoduc: "Giáo dục", sanxuat: "Sản xuất", chat: "Trò chuyện", kenh: "Kênh",
  kiosk: "Kiosk", chungtu: "Chứng từ", agent: "Trợ lý AI", dulieu: "Dữ liệu", khien: "Khiên bảo vệ", bieudo: "Biểu đồ", mat: "Con mắt", lop: "Lớp xếp chồng", ma: "Mã lập trình", nguoi: "Người",
  tainghe: "Tai nghe", sach: "Sách", vi: "Ví tiền", dongho: "Đồng hồ", tim: "Trái tim", tenlua: "Tên lửa", vong: "Mũi tên vòng", phichcam: "Phích cắm", lich: "Lịch", sao: "Ngôi sao", khoa: "Khoá", danhsach: "Danh sách", qua: "Hộp quà",
};
