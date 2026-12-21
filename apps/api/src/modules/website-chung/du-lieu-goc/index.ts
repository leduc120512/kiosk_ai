/*
 * Dữ liệu gốc của web, chỉ backend dùng: nạp lần đầu vào MongoDB (modules/website-nap-du-lieu) và phần không phải chữ của
 * danh sách lặp trang chủ (biểu tượng, ảnh từng thẻ) mà cổng đọc ghép vào (modules/website-cong-doc).
 * MongoDB là bản thật: sửa ở đây chỉ có tác dụng với cơ sở dữ liệu mới, hoặc giải pháp, chính sách mới thêm (db:seed).
 * Thông tin chung (CAU_HINH_SITE), chữ trợ lý, video nằm ở @kiosk-ai/shared/data vì web cũng dùng.
 */
export * from "./trang-chu";
export * from "./giai-phap";
export * from "./tin-tuc";
export * from "./tuyen-dung";
export * from "./chinh-sach";
