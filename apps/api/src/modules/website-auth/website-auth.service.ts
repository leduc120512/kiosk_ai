import { randomBytes } from "node:crypto";
import type { NguoiDungLuu } from "@kiosk-ai/shared/types";
import { LUAT_LUOT } from "@kiosk-ai/shared/utils";
import { env } from "../../config/env.js";
import { AppError, badRequest, forbidden, unauthorized } from "../../lib/http.js";
import { bang } from "../website-chung/bang.js";
import { ghiChan, ghiDangNhapSai, khoaDangNhap, xoaDangNhapSai } from "../website-chung/chong-spam.js";
import { datIdNguoi } from "../website-chung/nguoi-thao-tac.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";
import { bamMatKhau, dungMatKhau, kiemGia, kiemMatKhauMoi } from "./mat-khau.js";

/*
 * Đăng nhập trang quản trị bằng tài khoản lưu trong MongoDB (web_nguoi_dung), mật khẩu băm scrypt.
 * Mỗi lần đăng nhập mở một phiên (web_phien), mã phiên nằm trong token (claim `sid`, cùng tên với ERP).
 * Mọi yêu cầu cần đăng nhập đều kiểm phiên còn sống và tài khoản còn hoạt động (kiemPhien), nên đăng xuất, đổi mật khẩu,
 * khoá tài khoản có hiệu lực ngay, không đợi token hết hạn.
 * Gộp vào ERP thì bỏ cả module này, dùng /auth/login của ERP.
 */

/** Tên đăng nhập: chữ thường, số, dấu chấm, gạch dưới, gạch ngang; 3 tới 40 ký tự. */
export const MAU_TAI_KHOAN = /^[a-z0-9._-]{3,40}$/;
export const chuanTaiKhoan = (v: string): string => v.trim().toLowerCase();

const DON_VI: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86_400 };
/** Thời hạn phiên tính bằng giây, theo ACCESS_TOKEN_TTL (env.ts đã kiểm dạng "12h"). */
export const GIAY_PHIEN = Number.parseInt(env.ACCESS_TOKEN_TTL, 10) * (DON_VI[env.ACCESS_TOKEN_TTL.slice(-1)] ?? 3600);

const quaSoLan = (cho: number) =>
  new AppError(429, "RATE_LIMITED", `Tài khoản này nhập sai mật khẩu quá ${LUAT_LUOT["dang-nhap-sai"].toiDa} lần. Thử lại sau ${Math.ceil(cho / 60)} phút.`);

/** Có tài khoản nào chưa (trang đăng nhập hiện hướng dẫn tạo tài khoản đầu tiên khi chưa có). */
export async function coTaiKhoan(): Promise<boolean> {
  return (await bang().nguoiDung.countDocuments({ daXoa: false }, { limit: 1 })) > 0;
}

async function moPhien(nguoiDungId: string): Promise<{ sid: string; hetHan: Date }> {
  const sid = randomBytes(24).toString("base64url");
  const bayGio = Date.now();
  const hetHan = new Date(bayGio + GIAY_PHIEN * 1000);
  await bang().phien.insertOne({ _id: sid, nguoiDungId, taoLuc: new Date(bayGio), hetHan });
  return { sid, hetHan };
}

/**
 * Kiểm tên đăng nhập, mật khẩu, mở phiên. Sai 10 lần trong 15 phút thì tài khoản đó bị khoá tới hết cửa sổ (429).
 * Tên không có thật cũng băm một lần (kiemGia) và cũng trả cùng một câu, để không dò được tên nào có thật.
 */
export async function dangNhap(taiKhoanGo: string, matKhau: string, ip: string): Promise<{ nd: NguoiDungLuu; sid: string; hetHan: Date }> {
  const tk = chuanTaiKhoan(taiKhoanGo);
  const cho = await khoaDangNhap(tk);
  if (cho) {
    await ghiChan("dang-nhap-sai", `đăng nhập quản trị (tài khoản ${tk.slice(0, 40)})`, ip);
    throw quaSoLan(cho);
  }
  const nd = MAU_TAI_KHOAN.test(tk) ? await bang().nguoiDung.findOne({ taiKhoan: tk, daXoa: false }) : null;
  let dung = false;
  if (nd) dung = await dungMatKhau(matKhau, nd.matKhauBam);
  else await kiemGia(matKhau);
  if (!nd || !dung) {
    await ghiDangNhapSai(tk);
    throw unauthorized("Sai tài khoản hoặc mật khẩu.");
  }
  if (nd.trangThai !== "hoat-dong") throw forbidden("Tài khoản này đã bị khoá. Nhờ một quản trị viên khác mở lại.");
  datIdNguoi(nd._id);
  const [{ sid, hetHan }] = await Promise.all([
    moPhien(nd._id),
    xoaDangNhapSai(tk),
    bang().nguoiDung.updateOne({ _id: nd._id }, { $set: { dangNhapLuc: new Date() } }),
    ghiNhatKy(nd.hoTen, "đăng nhập trang quản trị"),
  ]);
  return { nd, sid, hetHan };
}

/**
 * Phiên trong token còn sống, đúng chủ, tài khoản còn hoạt động thì trả tài khoản; không thì 401 (trang quản trị về màn đăng nhập).
 * Gọi ở requireAuth cho mọi yêu cầu cần đăng nhập.
 */
export async function kiemPhien(sid: string | undefined, nguoiDungId: string): Promise<NguoiDungLuu> {
  if (!sid) throw unauthorized();
  const b = bang();
  // Hỏi song song: hàm này chạy ở mọi lời gọi của trang quản trị.
  const [phien, nd] = await Promise.all([b.phien.findOne({ _id: sid }), b.nguoiDung.findOne({ _id: nguoiDungId, daXoa: false })]);
  if (!phien || phien.nguoiDungId !== nguoiDungId || phien.hetHan.getTime() <= Date.now()) throw unauthorized();
  if (!nd || nd.trangThai !== "hoat-dong") throw unauthorized();
  return nd;
}

export async function dangXuat(sid: string | undefined): Promise<void> {
  if (sid) await bang().phien.deleteOne({ _id: sid });
}

/** Xoá mọi phiên của một tài khoản (trừ phiên đang dùng nếu có): đổi, đặt lại mật khẩu, khoá, xoá tài khoản. */
export async function xoaPhien(nguoiDungId: string, giuSid?: string): Promise<void> {
  await bang().phien.deleteMany(giuSid ? { nguoiDungId, _id: { $ne: giuSid } } : { nguoiDungId });
}

/** Tự đổi mật khẩu: phải đúng mật khẩu hiện tại (sai cũng tính vào số lần sai của tài khoản). Các máy khác đang đăng nhập bị đăng xuất. */
export async function doiMatKhau(nguoiDungId: string, sid: string | undefined, matKhauCu: string, matKhauMoi: string): Promise<void> {
  const b = bang();
  const nd = await b.nguoiDung.findOne({ _id: nguoiDungId, daXoa: false });
  if (!nd) throw unauthorized();
  const cho = await khoaDangNhap(nd.taiKhoan);
  if (cho) throw quaSoLan(cho);
  if (!(await dungMatKhau(matKhauCu, nd.matKhauBam))) {
    await ghiDangNhapSai(nd.taiKhoan);
    throw badRequest("Mật khẩu hiện tại không đúng.");
  }
  kiemMatKhauMoi(matKhauMoi, nd.taiKhoan);
  if (matKhauMoi === matKhauCu) throw badRequest("Mật khẩu mới phải khác mật khẩu hiện tại.");
  await b.nguoiDung.updateOne({ _id: nd._id }, { $set: { matKhauBam: await bamMatKhau(matKhauMoi), phaiDoiMatKhau: false, suaLuc: new Date() } });
  await xoaDangNhapSai(nd.taiKhoan);
  await xoaPhien(nd._id, sid);
  await ghiNhatKy(nd.hoTen, "đổi mật khẩu của mình");
}
