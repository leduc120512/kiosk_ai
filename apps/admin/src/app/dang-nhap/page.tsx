import { ChuyenVeWeb } from "@/features/auth/components/ChuyenVeWeb";
import { DUONG_GOC } from "@/lib/duong-goc";

export const metadata = { title: "Đăng nhập" };
export const dynamic = "force-dynamic";

/** Đường quay lại sau khi đăng nhập: chỉ nhận đường trong trang quản trị. */
const VE_HOP_LE = new RegExp(`^${DUONG_GOC}(?:[/?#][^\\\\]*)?$`);

/**
 * Quản trị không có màn đăng nhập riêng: đăng nhập ở hộp "Đăng nhập" trên trang chủ web (POST /quan-tri/phien).
 * Mọi chỗ cần đăng nhập (proxy.ts khi chưa có cookie, api.ts khi backend trả 401) về đây rồi chuyển sang trang chủ web, mở sẵn hộp,
 * kèm `ve` để đăng nhập xong quay lại đúng trang đang mở. Đăng xuất về đây với `thoat` thì chỉ về trang chủ.
 */
export default async function DangNhap({ searchParams }: { searchParams: Promise<{ ve?: string; thoat?: string }> }) {
  const { ve, thoat } = await searchParams;
  const den = thoat !== undefined ? "/" : ve && VE_HOP_LE.test(ve) ? `/?dang-nhap=${encodeURIComponent(ve)}` : "/?dang-nhap";
  return <ChuyenVeWeb den={den} />;
}
