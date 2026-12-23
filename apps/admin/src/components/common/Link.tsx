import LinkNext from "next/link";
import type { ComponentProps } from "react";

/**
 * Link của trang quản trị: không tải trước. Next tách mỗi lượt tải trước thành 2 yêu cầu (cây trang, rồi khung chờ) cho từng link
 * đang nhìn thấy, bấm vào lại thêm 1. Bảng tin có 15 link là 30 yêu cầu thừa. Trang quản trị nào cũng lấy số liệu mới mỗi lần mở
 * nên tải trước chỉ được khung chờ. Mọi link trong quản trị dùng component này, không import thẳng next/link.
 */
export default function Link(p: ComponentProps<typeof LinkNext>) {
  return <LinkNext prefetch={false} {...p} />;
}
