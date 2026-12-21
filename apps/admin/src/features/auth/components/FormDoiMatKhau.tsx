"use client";

import { useActionState } from "react";
import { doiMatKhau } from "@/features/auth/actions";
import { NHAN_O, NUT_CHINH, O_NHAP } from "@/components/common/ui";

/** Đổi mật khẩu của chính mình. Ô tên đăng nhập ẩn để trình quản lý mật khẩu lưu đúng tài khoản. */
export function FormDoiMatKhau({ taiKhoan }: { taiKhoan: string }) {
  const [loi, gui, dangGui] = useActionState(doiMatKhau, null);
  return (
    <form action={gui} className="space-y-4">
      <input type="text" name="taiKhoan" value={taiKhoan} autoComplete="username" readOnly hidden />
      <label className="block">
        <span className={NHAN_O}>Mật khẩu hiện tại</span>
        <input name="matKhauCu" type="password" autoComplete="current-password" required maxLength={200} autoFocus className={O_NHAP} />
      </label>
      <label className="block">
        <span className={NHAN_O}>Mật khẩu mới</span>
        <input name="matKhauMoi" type="password" autoComplete="new-password" required minLength={10} maxLength={200} className={O_NHAP} />
        <span className="mt-1 block text-xs text-ink-3">Ít nhất 10 ký tự, không chứa tên đăng nhập. Nên dùng một câu dễ nhớ.</span>
      </label>
      <label className="block">
        <span className={NHAN_O}>Nhập lại mật khẩu mới</span>
        <input name="nhapLai" type="password" autoComplete="new-password" required minLength={10} maxLength={200} className={O_NHAP} />
      </label>
      {loi ? (
        <p role="alert" className="rounded-lg bg-loi-nhat px-3 py-2 text-sm text-loi">
          {loi}
        </p>
      ) : null}
      <button type="submit" disabled={dangGui} className={`${NUT_CHINH} w-full`}>
        {dangGui ? "Đang đổi..." : "Đổi mật khẩu"}
      </button>
    </form>
  );
}
