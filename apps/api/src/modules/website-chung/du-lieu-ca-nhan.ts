/*
 * Dữ liệu cá nhân trả về tối thiểu: danh sách và trang chi tiết chỉ có số điện thoại đã che.
 * Số đầy đủ chỉ lấy qua đường riêng (POST .../so-dien-thoai), mỗi lần lấy ghi lịch sử bản ghi và nhật ký.
 */

/** Che bớt số điện thoại: 0912345678 ra "0912 *** 678". */
export const cheSo = (so: string): string => (so.length >= 7 ? `${so.slice(0, 4)} *** ${so.slice(-3)}` : "***");
