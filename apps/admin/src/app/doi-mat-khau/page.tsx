import Link from "@/components/common/Link";
import { FormDoiMatKhau } from "@/features/auth/components/FormDoiMatKhau";
import { NutDangXuat } from "@/features/auth/components/NutDangXuat";
import { toi } from "@/features/auth/queries";
import { AnhChu } from "@/components/common/AnhChu";
import logoToi from "@/assets/logo-kiosk-ai-nen-toi.webp";
import logoSang from "@/assets/logo-kiosk-ai.webp";

export const metadata = { title: "Đổi mật khẩu" };
export const dynamic = "force-dynamic";

/**
 * Đổi mật khẩu của chính mình, bố cục hai cột như hộp đăng nhập ở web khách. Nằm ngoài khung quản trị vì tài khoản phải đổi
 * mật khẩu (mới tạo, vừa đặt lại) chưa gọi được các API khác: khung có thanh bên sẽ không dựng được.
 */
export default async function DoiMatKhau() {
  const nd = await toi();
  const tam = nd.phaiDoiMatKhau;
  return (
    <main className="grid min-h-dvh place-items-center bg-nen p-4 sm:p-6">
      <div className="grid w-full max-w-[56rem] overflow-hidden rounded-3xl bg-the shadow-the-noi sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col gap-6 bg-brand-nhat p-6 sm:justify-between sm:gap-10 sm:p-9">
          {/* Logo là ảnh của web khách, dùng bản nền trong suốt theo chế độ sáng tối. */}
          <div>
            <img src={logoSang.src} alt="Kiosk AI" className="-ml-2.5 h-14 w-auto mix-blend-multiply dark:hidden" />
            <img src={logoToi.src} alt="Kiosk AI" className="hidden h-11 w-auto dark:block" />
          </div>
          <div>
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance">{tam ? "Đặt mật khẩu của riêng bạn" : "Đổi mật khẩu"}</h1>
            <p className="mt-2.5 text-[0.9375rem] text-ink-2">
              {tam ? "Bạn đang dùng mật khẩu tạm do người khác đặt. Đổi một lần là dùng được trang quản trị." : "Đổi xong, các máy khác đang đăng nhập tài khoản này sẽ bị đăng xuất."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full ring-1 ring-brand-vien">
              <AnhChu ten={nd.ten} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{nd.ten}</p>
              <p className="truncate text-sm text-ink-2">{nd.taiKhoan}</p>
            </div>
          </div>
        </div>
        <div className="p-6 sm:p-9">
          <FormDoiMatKhau taiKhoan={nd.taiKhoan} tam={tam} />
          <div className="mt-5 flex items-center justify-between text-sm">
            {tam ? (
              <span />
            ) : (
              <Link href="/" className="text-ink-2 hover:text-ink">
                Về Bảng tin
              </Link>
            )}
            <NutDangXuat />
          </div>
        </div>
      </div>
    </main>
  );
}
