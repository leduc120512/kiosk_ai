import { Suspense } from "react";
import { CotQuanLy } from "@/components/layout/CotQuanLy";
import { NavQuanLy } from "@/components/layout/NavQuanLy";
import { toi, type NguoiDangNhap } from "@/features/auth/queries";
import { soDem, thongTinWeb, xuatBanCuoi, type SoDem } from "@/features/dashboard/queries";

/** Khung các trang quản trị: cột "Quản lý website" bên trái, nội dung bên phải. */
export default async function KhungQuanTri({ children }: { children: React.ReactNode }) {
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
  return (
    <div className="flex h-dvh overflow-hidden">
      <CotQuanLy so={so} tenMien={web.tenMien} urlWeb={web.urlWeb} xuatBanCuoi={cuoi} nguoi={nguoi} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-line bg-the sm:hidden">
          <Suspense fallback={null}>
            <NavQuanLy so={so} ngang />
          </Suspense>
        </div>
        <main id="noi-dung-chinh" className="cuon-manh min-h-0 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
