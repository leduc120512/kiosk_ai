"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { api, LoiApi } from "@/lib/api";

// Đăng nhập, đăng xuất không phải server action: gọi route /quan-tri/phien (app/phien/route.ts).

/** Tự đổi mật khẩu. Xong thì về Bảng tin; các máy khác đang đăng nhập tài khoản này bị đăng xuất. */
export async function doiMatKhau(_truoc: string | null, form: FormData): Promise<string | null> {
  const matKhauCu = String(form.get("matKhauCu") ?? "").slice(0, 200);
  const matKhauMoi = String(form.get("matKhauMoi") ?? "").slice(0, 200);
  const nhapLai = String(form.get("nhapLai") ?? "").slice(0, 200);
  if (!matKhauCu || !matKhauMoi) return "Nhập đủ mật khẩu hiện tại và mật khẩu mới.";
  if (matKhauMoi !== nhapLai) return "Hai lần nhập mật khẩu mới không khớp.";
  try {
    await api("/website/auth/doi-mat-khau", { body: { matKhauCu, matKhauMoi } });
  } catch (e) {
    // Hết phiên thì api đã chuyển về /dang-nhap: cho lệnh chuyển trang đi tiếp.
    unstable_rethrow(e);
    return e instanceof LoiApi ? e.message : "Chưa đổi được mật khẩu, thử lại sau.";
  }
  redirect("/");
}
