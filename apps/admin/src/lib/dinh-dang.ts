/** Ngày giờ kiểu Việt Nam: 19/12/2026 10:25. */
export const ngayGio = (d: Date | null | undefined) =>
  d ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(d) : "";
