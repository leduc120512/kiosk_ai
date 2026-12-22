import type { PhongBanLuu } from "@kiosk-ai/shared/types";
import { bang } from "../website-chung/bang.js";
import { badRequest, notFound } from "../../lib/http.js";
import { coKhoaMaHoa, maHoa } from "../website-chung/ma-hoa.js";
import { conNguyen, kiemNen, suaNoiKhac } from "../website-chung/sua-noi-khac.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";

/** Phòng ban trả ra giao diện: không bao giờ có mật khẩu SMTP (chỉ biết đã lưu hay chưa qua smtp.coMatKhau). */
export type PhongBanCongKhai = Omit<PhongBanLuu, "smtpMatKhau"> & { thanhVien: string[] };

export async function dsPhongBan(trang: { limit: number; offset: number }): Promise<{ ds: PhongBanCongKhai[]; tong: number }> {
  const b = bang();
  const [ds, tong] = await Promise.all([
    b.phongBan.find({}, { projection: { smtpMatKhau: 0 } }).sort({ thuTu: 1 }).skip(trang.offset).limit(trang.limit).toArray(),
    b.phongBan.countDocuments(),
  ]);
  return { ds: ds.map((p) => ({ ...p, thanhVien: p.thanhVien ?? [] })), tong };
}

export const trangThaiMaHoa = () => ({ coKhoaMaHoa: coKhoaMaHoa() });

/**
 * Người nhận việc (giao yêu cầu tư vấn, phỏng vấn ứng viên): gộp thành viên của mọi phòng ban, bỏ trùng, xếp theo tên.
 * Gộp vào ERP thì đổi thân hàm sang đọc danh sách cán bộ của Nhân sự ERP.
 */
export async function nguoiNhanViec(): Promise<string[]> {
  const ds = await bang().phongBan.find({}, { projection: { thanhVien: 1 } }).toArray();
  return [...new Set(ds.flatMap((p) => p.thanhVien ?? []))].sort((a, c) => a.localeCompare(c, "vi"));
}

export interface PhongBanGui {
  ten: string;
  email: string;
  thanhVien: string[];
  smtp: { may: string; cong: number; baoMat: "ssl" | "starttls"; taiKhoan: string } | null;
  /** Rỗng là giữ mật khẩu cũ (mật khẩu chỉ ghi, không bao giờ trả lại). */
  matKhauMoi: string;
  nen?: string | undefined;
}

const CONG_SMTP = [25, 465, 587, 2525];

export async function luuPhongBan(id: string, g: PhongBanGui, ai: string): Promise<string> {
  const b = bang();
  const cu = await b.phongBan.findOne({ _id: id });
  if (!cu) throw notFound("Không thấy phòng ban này.");
  kiemNen(`Phòng “${cu.ten}”`, cu, g.nen);
  const ten = g.ten.trim();
  if (!ten) throw badRequest("Cần tên phòng ban.");
  const email = g.email.trim().toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw badRequest("Email nhận thư báo chưa đúng.");

  // Thành viên: bỏ khoảng trắng thừa, bỏ dòng trống, bỏ trùng (giữ thứ tự nhập).
  const thanhVien = [...new Set(g.thanhVien.map((n) => n.replace(/\s+/g, " ").trim()).filter(Boolean))];
  if (thanhVien.some((n) => n.length > 80)) throw badRequest("Tên thành viên dài quá 80 ký tự.");
  if (thanhVien.length > 100) throw badRequest("Mỗi phòng tối đa 100 thành viên.");

  const set: Partial<PhongBanLuu> = { ten, email, thanhVien, suaBoi: ai, suaLuc: new Date() };
  const viec: string[] = [];
  const truocTv = cu.thanhVien ?? [];
  const them = thanhVien.filter((n) => !truocTv.includes(n));
  const bot = truocTv.filter((n) => !thanhVien.includes(n));
  if (them.length) viec.push(`thêm thành viên ${them.join(", ")}`);
  if (bot.length) viec.push(`bỏ thành viên ${bot.join(", ")}`);

  let boMatKhauCu = false;
  if (g.smtp) {
    const s = g.smtp;
    const may = s.may.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/.test(may)) throw badRequest("Máy chủ SMTP chưa đúng, ví dụ smtp.gmail.com.");
    if (!CONG_SMTP.includes(s.cong)) throw badRequest("Cổng SMTP thường là 465 (SSL) hoặc 587 (STARTTLS).");
    const taiKhoan = s.taiKhoan.trim();
    if (!taiKhoan) throw badRequest("Cần tài khoản đăng nhập SMTP.");
    let coMatKhau = cu.smtp?.coMatKhau ?? false;
    const doiNoiGui = !!cu.smtp && (cu.smtp.may !== may || cu.smtp.taiKhoan !== taiKhoan);
    if (doiNoiGui && !g.matKhauMoi && coMatKhau) {
      boMatKhauCu = true;
      coMatKhau = false;
      viec.push("bỏ mật khẩu SMTP cũ vì đổi máy chủ hoặc tài khoản");
    }
    if (g.matKhauMoi) {
      set.smtpMatKhau = maHoa(g.matKhauMoi);
      coMatKhau = true;
      viec.push("đổi mật khẩu SMTP");
    }
    set.smtp = { may, cong: s.cong, baoMat: s.baoMat, taiKhoan, coMatKhau };
    if (!cu.smtp) viec.push("bật tài khoản gửi thư riêng");
  } else if (cu.smtp) {
    viec.push("bỏ tài khoản gửi thư riêng");
  }

  // Cấu hình (không phải dữ liệu nghiệp vụ của khách): bỏ SMTP là gỡ hẳn tài khoản, mật khẩu cũ không giữ lại.
  const kq = await b.phongBan.updateOne({ _id: id, ...conNguyen(cu) }, !g.smtp ? { $set: set, $unset: { smtp: "", smtpMatKhau: "" } } : boMatKhauCu ? { $set: set, $unset: { smtpMatKhau: "" } } : { $set: set });
  if (!kq.matchedCount) throw suaNoiKhac(`Phòng “${cu.ten}”`, undefined);
  await ghiNhatKy(ai, `sửa phòng ban “${ten}”${viec.length ? ` (${viec.join("; ")})` : ""}`);
  return "Đã lưu phòng ban.";
}
