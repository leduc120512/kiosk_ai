import { FormDangNhap } from "@/features/auth/components/FormDangNhap";
import { THE } from "@/components/common/ui";
import { api } from "@/lib/api";

export const metadata = { title: "Đăng nhập" };

export default async function DangNhap() {
  // Hỏi backend có cần mật khẩu không. Backend chưa chạy thì báo luôn.
  let canMatKhau = true;
  let loi = "";
  try {
    ({ canMatKhau } = await api<{ canMatKhau: boolean }>("/website/auth/che-do"));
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
        {loi ? <p className="rounded-lg bg-loi-nhat px-3 py-2 text-sm text-loi">{loi}</p> : <FormDangNhap canMatKhau={canMatKhau} />}
      </div>
    </main>
  );
}
