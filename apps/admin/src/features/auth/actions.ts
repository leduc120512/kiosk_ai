"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, COOKIE_PHIEN, LoiApi } from "@/lib/api";
import { DUONG_GOC } from "@/lib/duong-goc";

/** Đăng nhập: hỏi backend, giữ token trong cookie httpOnly (JavaScript trên trang không đọc được). */
export async function dangNhap(_truoc: string | null, form: FormData): Promise<string | null> {
  const taiKhoan = String(form.get("taiKhoan") ?? "").slice(0, 100);
  const matKhau = String(form.get("matKhau") ?? "").slice(0, 200);
  let token: string;
  try {
    ({ token } = await api<{ token: string }>("/website/auth/dang-nhap", { body: { taiKhoan, matKhau }, khongChuyen: true }));
  } catch (e) {
    return e instanceof LoiApi ? e.message : "Chưa đăng nhập được, thử lại sau.";
  }
  (await cookies()).set(COOKIE_PHIEN, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    // Cookie phiên chỉ gửi cho trang quản trị, không gửi kèm khi khách xem web.
    path: DUONG_GOC,
    maxAge: 12 * 3600,
  });
  redirect("/");
}

export async function dangXuat(): Promise<void> {
  (await cookies()).delete({ name: COOKIE_PHIEN, path: DUONG_GOC });
  redirect("/dang-nhap");
}
