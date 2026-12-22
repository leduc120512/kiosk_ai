/** Mốc "lần sửa cuối" của bản đang mở, gửi kèm khi lưu để backend biết bản này có bị sửa ở nơi khác không. */
export const mocSua = (suaLuc: Date | undefined) => suaLuc?.toISOString() ?? "";
