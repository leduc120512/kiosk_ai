import { randomUUID } from "node:crypto";
import { MongoServerError } from "mongodb";
import type { NguoiDungLuu, TaiKhoan } from "@kiosk-ai/shared/types";
import { badRequest, conflict, notFound } from "../../lib/http.js";
import { bang } from "../website-chung/bang.js";
import { xoaDangNhapSai } from "../website-chung/chong-spam.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";
import { bamMatKhau, kiemMatKhauMoi } from "./mat-khau.js";
import { chuanTaiKhoan, MAU_TAI_KHOAN, xoaPhien } from "./website-auth.service.js";

/*
 * Quản lý tài khoản quản trị (Cài đặt > Tài khoản). Mật khẩu do người khác đặt (tạo mới, đặt lại) luôn bắt đổi ở lần đăng nhập tới.
 * Không tự khoá, tự xoá, tự đặt lại mật khẩu cho chính mình: người đang thao tác luôn còn hoạt động nên hệ thống không bao giờ
 * mất hết tài khoản vào được. Xoá là xoá mềm.
 */

const raNgoai = (nd: NguoiDungLuu): TaiKhoan => ({
  id: nd._id,
  taiKhoan: nd.taiKhoan,
  hoTen: nd.hoTen,
  trangThai: nd.trangThai,
  phaiDoiMatKhau: nd.phaiDoiMatKhau,
  taoLuc: nd.taoLuc,
  taoBoi: nd.taoBoi,
  dangNhapLuc: nd.dangNhapLuc ?? null,
});

const kiemHoTen = (v: string): string => {
  const hoTen = v.trim().replace(/\s+/g, " ");
  if (!hoTen) throw badRequest("Nhập họ tên.");
  return hoTen;
};

async function layTaiKhoan(id: string): Promise<NguoiDungLuu> {
  const nd = await bang().nguoiDung.findOne({ _id: id, daXoa: false });
  if (!nd) throw notFound("Không có tài khoản này.");
  return nd;
}

const khongPhaiMinh = (id: string, toiId: string, viec: string) => {
  if (id === toiId) throw badRequest(`Không ${viec} chính tài khoản đang đăng nhập.`);
};

export async function dsTaiKhoan(trang: { limit: number; offset: number }): Promise<{ ds: TaiKhoan[]; tong: number }> {
  const b = bang();
  const [ds, tong] = await Promise.all([
    b.nguoiDung.find({ daXoa: false }).sort({ taoLuc: 1 }).skip(trang.offset).limit(trang.limit).toArray(),
    b.nguoiDung.countDocuments({ daXoa: false }),
  ]);
  return { ds: ds.map(raNgoai), tong };
}

/** Tạo tài khoản. Dùng chung cho màn quản trị và lệnh tạo tài khoản đầu tiên (`ai` là người tạo). */
export async function taoTaiKhoan(g: { taiKhoan: string; hoTen: string; matKhau: string }, ai: string): Promise<TaiKhoan> {
  const tk = chuanTaiKhoan(g.taiKhoan);
  if (!MAU_TAI_KHOAN.test(tk)) throw badRequest("Tên đăng nhập 3 tới 40 ký tự: chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang.");
  const hoTen = kiemHoTen(g.hoTen);
  kiemMatKhauMoi(g.matKhau, tk);
  const bayGio = new Date();
  const nd: NguoiDungLuu = {
    _id: randomUUID(),
    taiKhoan: tk,
    hoTen,
    matKhauBam: await bamMatKhau(g.matKhau),
    trangThai: "hoat-dong",
    phaiDoiMatKhau: true,
    taoLuc: bayGio,
    taoBoi: ai,
    suaLuc: bayGio,
    daXoa: false,
  };
  try {
    await bang().nguoiDung.insertOne(nd);
  } catch (e) {
    if (e instanceof MongoServerError && e.code === 11000) throw conflict(`Tên đăng nhập "${tk}" đã có.`);
    throw e;
  }
  await ghiNhatKy(ai, `tạo tài khoản quản trị ${tk} (${hoTen})`);
  return raNgoai(nd);
}

export async function doiHoTen(id: string, hoTenMoi: string, ai: string): Promise<void> {
  const nd = await layTaiKhoan(id);
  const hoTen = kiemHoTen(hoTenMoi);
  if (hoTen === nd.hoTen) return;
  await bang().nguoiDung.updateOne({ _id: id }, { $set: { hoTen, suaLuc: new Date() } });
  await ghiNhatKy(ai, `đổi họ tên tài khoản ${nd.taiKhoan}: ${nd.hoTen} thành ${hoTen}`);
}

/** Đặt lại mật khẩu cho người quên: mật khẩu tạm, bắt đổi ở lần đăng nhập tới, đăng xuất mọi máy, gỡ khoá do nhập sai. */
export async function datLaiMatKhau(id: string, matKhau: string, ai: string, toiId: string): Promise<void> {
  khongPhaiMinh(id, toiId, "đặt lại mật khẩu cho");
  const nd = await layTaiKhoan(id);
  kiemMatKhauMoi(matKhau, nd.taiKhoan);
  await bang().nguoiDung.updateOne({ _id: id }, { $set: { matKhauBam: await bamMatKhau(matKhau), phaiDoiMatKhau: true, suaLuc: new Date() } });
  await xoaPhien(id);
  await xoaDangNhapSai(nd.taiKhoan);
  await ghiNhatKy(ai, `đặt lại mật khẩu tài khoản ${nd.taiKhoan}`);
}

export async function khoaTaiKhoan(id: string, khoa: boolean, ai: string, toiId: string): Promise<void> {
  if (khoa) khongPhaiMinh(id, toiId, "khoá");
  const nd = await layTaiKhoan(id);
  const trangThai = khoa ? "da-khoa" : "hoat-dong";
  if (nd.trangThai === trangThai) return;
  await bang().nguoiDung.updateOne({ _id: id }, { $set: { trangThai, suaLuc: new Date() } });
  if (khoa) await xoaPhien(id);
  await ghiNhatKy(ai, `${khoa ? "khoá" : "mở khoá"} tài khoản ${nd.taiKhoan}`);
}

export async function xoaTaiKhoan(id: string, ai: string, toiId: string): Promise<void> {
  khongPhaiMinh(id, toiId, "xoá");
  const nd = await layTaiKhoan(id);
  const bayGio = new Date();
  await bang().nguoiDung.updateOne({ _id: id }, { $set: { daXoa: true, xoaLuc: bayGio, suaLuc: bayGio } });
  await xoaPhien(id);
  await ghiNhatKy(ai, `xoá tài khoản ${nd.taiKhoan} (${nd.hoTen})`);
}
