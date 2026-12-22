"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong, maDuong } from "@/lib/api";
import type { KetQua } from "@/lib/kieu";

/*
 * Lưu phòng ban: thành viên, email nhận thư báo, tài khoản gửi thư (SMTP). Chỉ gọi backend (module website-phong-ban);
 * backend kiểm dữ liệu, mã hoá mật khẩu, ghi nhật ký.
 */

export interface PhongBanGui {
  id: string;
  ten: string;
  email: string;
  /** Tên nhân viên của phòng, là người được giao yêu cầu, phỏng vấn. */
  thanhVien: string[];
  smtp: { may: string; cong: number; baoMat: "ssl" | "starttls"; taiKhoan: string } | null;
  /** Rỗng là giữ mật khẩu cũ (ô mật khẩu chỉ ghi, không bao giờ hiện lại). */
  matKhauMoi: string;
  /** Mốc lần sửa cuối của bản đang mở (mocSua). Bỏ trống là lưu đè. */
  nen?: string;
}

export async function luuPhongBan(g: PhongBanGui): Promise<KetQua> {
  return hanhDong(async () => {
    const { id, ...than } = g;
    const kq = await api<{ thongBao: string }>(`/website/phong-ban/${maDuong(id)}`, { method: "PUT", body: than });
    revalidatePath("/", "layout");
    return kq.thongBao;
  });
}
