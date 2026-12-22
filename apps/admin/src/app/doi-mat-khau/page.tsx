import Link from "next/link";
import { FormDoiMatKhau } from "@/features/auth/components/FormDoiMatKhau";
import { NutDangXuat } from "@/features/auth/components/NutDangXuat";
import { toi } from "@/features/auth/queries";
import { THE } from "@/components/common/ui";

export const metadata = { title: "Đổi mật khẩu" };
export const dynamic = "force-dynamic";

/**
 * Đổi mật khẩu của chính mình. Nằm ngoài khung quản trị vì tài khoản phải đổi mật khẩu (mới tạo, vừa đặt lại) chưa gọi được
 * các API khác: khung có thanh bên sẽ không dựng được.
 */
export default async function DoiMatKhau() {
  const nd = await toi();
  return (
    <main className="grid min-h-dvh place-items-center bg-nen p-4">
      <div className={`${THE} w-full max-w-sm space-y-5 p-6`}>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Đổi mật khẩu</h1>
          <p className="text-sm text-ink-3">
            {nd.ten} · {nd.taiKhoan}
          </p>
        </div>
        {nd.phaiDoiMatKhau ? (
          <p className="rounded-lg bg-warn-nhat px-3 py-2 text-sm text-warn">Mật khẩu hiện tại là mật khẩu tạm do người khác đặt. Đổi sang mật khẩu của riêng bạn để dùng trang quản trị.</p>
        ) : null}
        <FormDoiMatKhau taiKhoan={nd.taiKhoan} />
        <div className="flex items-center justify-between border-t border-line pt-4 text-sm">
          {nd.phaiDoiMatKhau ? <span /> : <Link href="/" className="text-ink-2 hover:text-ink">← Về Bảng tin</Link>}
          <NutDangXuat />
        </div>
      </div>
    </main>
  );
}
