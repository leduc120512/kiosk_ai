import type { Metadata } from "next";
import { KhungSite } from "@/components/layout/KhungSite";
import { NoiDung404 } from "@/components/layout/NoiDung404";
import { chu } from "@/lib/chu";
import { napChung } from "@/lib/du-lieu-chung";
import RootLayout, { generateMetadata as metadataGoc } from "./layout";

export async function generateMetadata(): Promise<Metadata> {
  await napChung();
  return { ...(await metadataGoc()), title: chu("Không tìm thấy trang"), robots: { index: false, follow: false } };
}

/**
 * Đường dẫn không khớp trang nào (vd /abc-khong-ton-tai). Next không bọc layout cho tệp này nên tự dựng cả thẻ html (RootLayout) và KhungSite.
 * Không dùng app/not-found.tsx: Next nhúng tệp đó vào HTML của mọi trang, có header và chân trang thì mỗi trang nặng thêm khoảng 100 KB.
 * Bật bằng `experimental.globalNotFound` trong next.config.ts.
 */
export default async function KhongCoTrang() {
  await napChung();
  return (
    <RootLayout>
      <KhungSite>
        <NoiDung404 />
      </KhungSite>
    </RootLayout>
  );
}
