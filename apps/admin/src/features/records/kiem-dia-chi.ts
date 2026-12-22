/** Máy trong nhà: localhost, 127.x, 10.x, 192.168.x, 172.16 tới 172.31, tên miền .local, .localhost. Khách ngoài mạng không mở được. */
const NOI_BO = /^(localhost|.+\.localhost|.+\.local|127\.[\d.]+|0\.0\.0\.0|10\.[\d.]+|192\.168\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+|\[::1?\])$/i;

/** Câu cảnh báo cho ô "Địa chỉ web"; null là ổn. Chỉ nhắc, không chặn lưu (máy thử vẫn cần localhost). */
export function canhBaoDiaChiWeb(diaChi: string): string | null {
  let u: URL;
  try {
    u = new URL(diaChi.trim());
  } catch {
    return "Địa chỉ chưa đúng dạng, ví dụ https://ten-mien.vn.";
  }
  if (NOI_BO.test(u.hostname)) return "Đây là địa chỉ máy nội bộ. Google và khách không mở được: sitemap, link chia sẻ sẽ sai. Đổi sang tên miền thật trước khi chạy chính thức.";
  if (u.protocol !== "https:") return "Địa chỉ chưa phải https. Trình duyệt sẽ báo web không an toàn, Google xếp hạng thấp hơn. Nên dùng https://.";
  return null;
}
