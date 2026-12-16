import type { NhuCauTuVan } from "./lien-he";

/** Một nút đi kèm câu trả lời của trợ lý: mở trang trong web, hoặc mở form để lại số điện thoại ngay trong khung chat. */
export type HanhDongTroLy = { kieu: "link"; nhan: string; duongDan: string } | { kieu: "lien-he"; nhan: string };

/** Câu trả lời của trợ lý (cũng là nội dung một tin nhắn). */
export interface TraLoiTroLy {
  /** Các đoạn văn, hiện lần lượt trong bong bóng. */
  doan: string[];
  /** Gạch đầu dòng sau các đoạn văn (các gói, các bước...). */
  danhSach?: string[];
  /** Đoạn kết sau danh sách. */
  ket?: string;
  hanhDong?: HanhDongTroLy[];
  /** Câu hỏi gợi ý tiếp theo, hiện thành nút bấm nhanh dưới tin nhắn cuối. */
  goiY?: string[];
  /** Người dùng muốn được gọi lại: giao diện gắn form để lại số điện thoại vào câu trả lời. */
  moFormSo?: boolean;
  /** Chủ đề câu trả lời (slug giải pháp, "bang-gia"...), để chọn sẵn "Cần tư vấn về" trong form. */
  chuDe?: string;
}

/**
 * Ai nói: trợ lý AI, người dùng, chuyên viên tư vấn (sau khi khách để lại số), hoặc dòng hệ thống ("Đã chuyển cho chuyên viên...").
 */
export type VaiTroTinNhan = "tro-ly" | "nguoi-dung" | "chuyen-vien" | "he-thong";

/** Form để lại số điện thoại nằm trong một tin nhắn của trợ lý. */
export interface FormSoTroLy {
  /** Chọn sẵn ở ô "Cần tư vấn về". */
  nhuCau: NhuCauTuVan;
  /** Số khách vừa gõ trong khung chat, điền sẵn để khách chỉ việc bấm gửi. */
  soGoiY?: string;
  /** Đã gửi xong: số đã che (09xx xxx 678), form thu lại thành dòng báo đã gửi. */
  daGui?: string;
}

export interface TinNhanTroLy extends TraLoiTroLy {
  id: string;
  vaiTro: VaiTroTinNhan;
  form?: FormSoTroLy;
}

/** Khách đã để lại số qua trợ lý: khung chat chuyển sang chuyên viên phụ trách. */
export interface LienHeTroLy {
  soDienThoai: string;
  /** Tên khách tự nhập, có thể rỗng. */
  hoTen: string;
}
