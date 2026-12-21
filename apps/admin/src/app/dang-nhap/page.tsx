import { FormDangNhap } from "@/features/auth/components/FormDangNhap";
import { coTaiKhoan } from "@/features/auth/queries";
import { THE } from "@/components/common/ui";

export const metadata = { title: "Đăng nhập" };
export const dynamic = "force-dynamic";

export default async function DangNhap() {
  // Chưa có tài khoản nào thì chỉ cách tạo (chỉ làm được trên máy chủ, không có đường tạo qua web). Backend chưa chạy thì báo luôn.
  let co = true;
  let loi = "";
  try {
    co = await coTaiKhoan();
  } catch (e) {
    loi = e instanceof Error ? e.message : "Chưa kết nối được backend.";
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-nen p-4">
      <div className={`${THE} w-full max-w-sm space-y-5 p-6`}>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Quản lý website</h1>
          <p className="text-sm text-ink-3">Đăng nhập để sửa nội dung web Kiosk AI.</p>
        </div>
        {loi ? (
          <p className="rounded-lg bg-loi-nhat px-3 py-2 text-sm text-loi">{loi}</p>
        ) : co ? (
          <FormDangNhap />
        ) : (
          <div className="space-y-2 rounded-lg bg-warn-nhat px-3 py-3 text-sm text-warn">
            <p className="font-medium">Chưa có tài khoản quản trị nào.</p>
            <p>Người quản lý máy chủ tạo tài khoản đầu tiên bằng lệnh ở thư mục gốc repo:</p>
            <code className="block rounded bg-the px-2 py-1.5 text-xs break-all text-ink">pnpm --filter @kiosk-ai/api tai-khoan -- --tai-khoan admin --ho-ten &quot;Họ tên&quot;</code>
            <p>Lệnh in mật khẩu tạm một lần; lần đăng nhập đầu sẽ phải đổi.</p>
          </div>
        )}
      </div>
    </main>
  );
}
