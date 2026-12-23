/*
 * Dữ liệu cá nhân trả về tối thiểu: danh sách và trang chi tiết chỉ có số điện thoại, email ứng viên đã che.
 * Số đầy đủ chỉ lấy qua đường riêng (POST .../so-dien-thoai, .../email), mỗi lần lấy ghi lịch sử bản ghi và nhật ký.
 */

/** Che bớt số điện thoại: 0912345678 ra "0912 *** 678". */
export const cheSo = (so: string): string => (so.length >= 7 ? `${so.slice(0, 4)} *** ${so.slice(-3)}` : "***");

/** Che bớt email: nguyenvana@gmail.com ra "ng***@gmail.com". Tên hộp thư ngắn thì chỉ để một chữ. */
export function cheEmail(email: string): string {
  const cat = email.lastIndexOf("@");
  return cat > 0 ? `${email.slice(0, cat > 3 ? 2 : 1)}***${email.slice(cat)}` : "***";
}
