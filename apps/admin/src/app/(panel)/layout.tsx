import { Suspense } from "react";
import { KhungBaoNoi } from "@/components/common/BaoNoi";
import { CotQuanLy } from "@/components/layout/CotQuanLy";
import { NavQuanLy } from "@/components/layout/NavQuanLy";
import { toi, type NguoiDangNhap } from "@/features/auth/queries";
import { soDem, thongTinWeb, xuatBanCuoi, type SoDem } from "@/features/dashboard/queries";

/** Cột trái kèm số liệu (số việc chờ, tên người, địa chỉ web) lấy từ backend. */
async function CotCoSo() {
  // Backend chưa chạy thì vẫn vẽ khung, trang con tự báo lỗi.
  let so: SoDem | null = null;
  let web = { tenMien: "kioskai.vn", urlWeb: "http://localhost:3050" };
  let cuoi: Date | null = null;
  let nguoi: NguoiDangNhap | null = null;
  try {
    [so, web, cuoi, nguoi] = await Promise.all([soDem(), thongTinWeb(), xuatBanCuoi(), toi()]);
  } catch (e) {
    const { unstable_rethrow } = await import("next/navigation");
    unstable_rethrow(e);
    so = null;
  }
  return <CotQuanLy so={so} tenMien={web.tenMien} urlWeb={web.urlWeb} xuatBanCuoi={cuoi} nguoi={nguoi} />;
}

/** Khung các trang quản trị: cột "Quản lý website" bên trái, nội dung bên phải. Khung hiện ngay, số đếm và tên người tới sau. */
export default function KhungQuanTri({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden">
      <Suspense fallback={<CotQuanLy so={null} tenMien="" urlWeb="/" xuatBanCuoi={null} nguoi={null} dangTai />}>
        <CotCoSo />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-line bg-the sm:hidden">
          <Suspense fallback={null}>
            <NavQuanLy so={null} ngang />
          </Suspense>
        </div>
        <main id="noi-dung-chinh" className="cuon-manh min-h-0 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
      <KhungBaoNoi />
    </div>
  );
}
