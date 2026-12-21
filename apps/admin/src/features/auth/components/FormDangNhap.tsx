"use client";

import { useActionState, useState } from "react";
import { dangNhap } from "@/features/auth/actions";
import { NHAN_O, NUT_CHINH, O_NHAP } from "@/components/common/ui";

/**
 * Form đăng nhập: luôn hỏi tên đăng nhập và mật khẩu. React tự xoá form sau mỗi lần gửi; ô tên đăng nhập giữ trong state
 * để gõ sai mật khẩu không phải gõ lại tên.
 */
export function FormDangNhap() {
  const [loi, gui, dangGui] = useActionState(dangNhap, null);
  const [taiKhoan, datTaiKhoan] = useState("");
  return (
    <form action={gui} className="space-y-4">
      <label className="block">
        <span className={NHAN_O}>Tên đăng nhập</span>
        <input name="taiKhoan" value={taiKhoan} onChange={(e) => datTaiKhoan(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={100} autoFocus className={O_NHAP} />
      </label>
      <label className="block">
        <span className={NHAN_O}>Mật khẩu</span>
        <input name="matKhau" type="password" autoComplete="current-password" required maxLength={200} className={O_NHAP} />
      </label>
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
