"use client";

import { useActionState } from "react";
import { dangNhap } from "@/features/auth/actions";
import { NHAN_O, NUT_CHINH, O_NHAP } from "@/components/common/ui";

/** Form đăng nhập. Máy dev chưa khai tài khoản thì chỉ có nút vào. */
export function FormDangNhap({ canMatKhau }: { canMatKhau: boolean }) {
  const [loi, gui, dangGui] = useActionState(dangNhap, null);
  return (
    <form action={gui} className="space-y-4">
      {canMatKhau ? (
        <>
          <label className="block">
            <span className={NHAN_O}>Tài khoản</span>
            <input name="taiKhoan" autoComplete="username" required className={O_NHAP} />
          </label>
          <label className="block">
            <span className={NHAN_O}>Mật khẩu</span>
            <input name="matKhau" type="password" autoComplete="current-password" required className={O_NHAP} />
          </label>
        </>
      ) : (
        <p className="rounded-lg bg-warn-nhat px-3 py-2 text-sm text-warn">Máy dev chưa khai tài khoản quản trị nên vào thẳng. Bản chạy thật luôn hỏi mật khẩu.</p>
      )}
      {loi ? (
        <p role="alert" className="rounded-lg bg-loi-nhat px-3 py-2 text-sm text-loi">
          {loi}
        </p>
      ) : null}
      <button type="submit" disabled={dangGui} className={`${NUT_CHINH} w-full`}>
        {dangGui ? "Đang vào..." : "Đăng nhập"}
      </button>
    </form>
  );
}
