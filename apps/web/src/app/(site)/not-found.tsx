import { NoiDung404 } from "@/components/layout/NoiDung404";
import { napChung } from "@/lib/du-lieu-chung";

/**
 * Trang gọi `notFound()` (bài, vị trí, giải pháp không còn): hiện trong layout "(site)" nên đã có header, chân trang.
 * Next gửi kèm phần này theo MỌI trang, nên giữ nhẹ, không bọc KhungSite. Đường dẫn không khớp trang nào: app/global-not-found.tsx.
 */
export default async function KhongTimThay() {
  await napChung();
  return <NoiDung404 />;
}
