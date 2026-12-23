import type { DongLichSu, NhanTinLuu, TrangThaiYeuCau, YeuCauLuu } from "@kiosk-ai/shared/types";
import { boDau } from "@kiosk-ai/shared/utils";
import { demTheoTrangThai } from "../website-chung/truy-van.js";
import { bang } from "../website-chung/bang.js";
import { demChan } from "../website-chung/chong-spam.js";
import { cheSo } from "../website-chung/du-lieu-ca-nhan.js";
import { badRequest, notFound } from "../../lib/http.js";
import { conNguyen, kiemNen, suaNoiKhac } from "../website-chung/sua-noi-khac.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";
import { mauTim } from "../website-chung/truy-van.js";
import { nguoiNhanViec } from "../website-phong-ban/website-phong-ban.service.js";

/*
 * Khách liên hệ: yêu cầu tư vấn, đăng ký nhận tin. Đây là dữ liệu cá nhân:
 * danh sách, chi tiết chỉ trả số đã che; lấy số đầy đủ, chép danh sách email, sửa, huỷ đều ghi lịch sử bản ghi và nhật ký chung.
 */

export const TEN_TT_YEU_CAU: Record<TrangThaiYeuCau, string> = {
  moi: "Mới",
  "da-lien-he": "Đã liên hệ",
  "dang-tu-van": "Đang tư vấn",
  "da-bao-gia": "Đã báo giá",
  "thanh-cong": "Thành công",
  "khong-phu-hop": "Không phù hợp",
  rac: "Rác",
};
export const TT_YEU_CAU = Object.keys(TEN_TT_YEU_CAU) as [TrangThaiYeuCau, ...TrangThaiYeuCau[]];

type Trang = { limit: number; offset: number };

/** Một dòng ở danh sách yêu cầu: không có mô tả, ghi chú, lịch sử; số đã che. */
export type DongYeuCau = Omit<YeuCauLuu, "lichSu" | "ghiChu" | "moTa" | "timKiem">;

export async function dsYeuCau(loc: { tt: TrangThaiYeuCau | undefined; q: string }, trang: Trang): Promise<{ ds: DongYeuCau[]; tong: number }> {
  const b = bang();
  const dk: Record<string, unknown> = {};
  if (loc.tt) dk.trangThai = loc.tt;
  const t = boDau(loc.q);
  if (t) dk.timKiem = { $regex: mauTim(t) };
  const [ds, tong] = await Promise.all([
    b.yeuCau
      .find(dk, { projection: { lichSu: 0, ghiChu: 0, moTa: 0, timKiem: 0 } })
      .sort({ luc: -1 })
      .skip(trang.offset)
      .limit(trang.limit)
      .toArray(),
    b.yeuCau.countDocuments(dk),
  ]);
  return { ds: ds.map((y) => ({ ...y, soDienThoai: cheSo(y.soDienThoai) })), tong };
}

/** Số cho các thẻ đầu trang Khách liên hệ. */
export async function demLienHe(): Promise<{ moi: number; tong: number; troLy: number; dangNhan: number; theoTrangThai: Record<string, number> }> {
  const b = bang();
  const [theoTrangThai, troLy, dangNhan] = await Promise.all([
    demTheoTrangThai(b.yeuCau),
    b.yeuCau.countDocuments({ nguon: "tro-ly" }),
    b.nhanTin.countDocuments({ trangThai: "dang-nhan" }),
  ]);
  return { moi: theoTrangThai.moi ?? 0, tong: Object.values(theoTrangThai).reduce((a, n) => a + n, 0), troLy, dangNhan, theoTrangThai };
}

export const thongKeChan = (ngay: number) => demChan(ngay);

/** Một yêu cầu (số đã che; số đầy đủ lấy qua laySoYeuCau). */
export async function motYeuCau(ma: string): Promise<Omit<YeuCauLuu, "timKiem">> {
  const y = await bang().yeuCau.findOne({ _id: ma }, { projection: { timKiem: 0 } });
  if (!y) throw notFound("Không còn yêu cầu này.");
  return { ...y, soDienThoai: cheSo(y.soDienThoai) };
}

export interface XuLyYeuCau {
  trangThai: TrangThaiYeuCau;
  phuTrach: string;
  ghiChu: string;
  nen?: string | undefined;
}

export async function luuYeuCau(ma: string, moi: XuLyYeuCau, ai: string): Promise<string> {
  const b = bang();
  const y = await b.yeuCau.findOne({ _id: ma }, { projection: { trangThai: 1, phuTrach: 1, ghiChu: 1, suaLuc: 1, suaBoi: 1 } });
  if (!y) throw notFound("Không còn yêu cầu này.");
  kiemNen("Yêu cầu này", y, moi.nen);
  const phuTrach = moi.phuTrach.trim();
  // Người phụ trách phải là thành viên một phòng ban; giữ nguyên người cũ thì vẫn cho (dù đã rời phòng).
  if (phuTrach && phuTrach !== y.phuTrach && !(await nguoiNhanViec()).includes(phuTrach))
    throw badRequest("Người phụ trách không có trong danh sách thành viên phòng ban (Thông tin chung > Phòng ban).");
  const ghiChu = moi.ghiChu.trim().slice(0, 1000);
  const luc = new Date();
  const lichSu: DongLichSu[] = [];
  const doi: string[] = [];
  if (moi.trangThai !== y.trangThai) {
    lichSu.push({ luc, ai, viec: `chuyển trạng thái “${TEN_TT_YEU_CAU[y.trangThai]}” → “${TEN_TT_YEU_CAU[moi.trangThai]}”` });
    doi.push("trạng thái");
  }
  if (phuTrach !== y.phuTrach) {
    lichSu.push({ luc, ai, viec: phuTrach ? `giao cho ${phuTrach}` : "bỏ người phụ trách" });
    doi.push("người phụ trách");
  }
  if (ghiChu !== y.ghiChu) {
    lichSu.push({ luc, ai, viec: "sửa ghi chú nội bộ" });
    doi.push("ghi chú");
  }
  if (!doi.length) return "Không có thay đổi.";
  const kq = await b.yeuCau.updateOne({ _id: ma, ...conNguyen(y) }, { $set: { trangThai: moi.trangThai, phuTrach, ghiChu, suaBoi: ai, suaLuc: luc }, $push: { lichSu: { $each: lichSu } } });
  if (!kq.matchedCount) throw suaNoiKhac("Yêu cầu này", undefined);
  await ghiNhatKy(ai, `sửa yêu cầu ${ma}: ${doi.join(", ")}`);
  return `Đã lưu ${doi.join(", ")}.`;
}

/** Số điện thoại đầy đủ của một yêu cầu (để gọi, sao chép). Mỗi lần lấy ghi lịch sử yêu cầu và nhật ký. */
export async function laySoYeuCau(ma: string, ai: string): Promise<string> {
  const y = await bang().yeuCau.findOneAndUpdate({ _id: ma }, { $push: { lichSu: { luc: new Date(), ai, viec: "xem số điện thoại đầy đủ" } } }, { projection: { soDienThoai: 1 } });
  if (!y) throw notFound("Không còn yêu cầu này.");
  await ghiNhatKy(ai, `xem số điện thoại của yêu cầu ${ma}`);
  return y.soDienThoai;
}

export async function dsNhanTin(trang: Trang): Promise<{ ds: NhanTinLuu[]; tong: number }> {
  const b = bang();
  const [ds, tong] = await Promise.all([b.nhanTin.find({}).sort({ luc: -1 }).skip(trang.offset).limit(trang.limit).toArray(), b.nhanTin.countDocuments()]);
  return { ds, tong };
}

/** Giới hạn một lần chép danh sách email (dán vào BCC). */
const EMAIL_TOI_DA = 5000;

/** Mọi email đang nhận tin (dán vào ô BCC), có ghi nhật ký. */
export async function layEmailNhanTin(ai: string): Promise<{ ds: string[]; tong: number }> {
  const b = bang();
  const [ds, tong] = await Promise.all([
    b.nhanTin.find({ trangThai: "dang-nhan" }, { projection: { _id: 1 } }).sort({ luc: 1 }).limit(EMAIL_TOI_DA).toArray(),
    b.nhanTin.countDocuments({ trangThai: "dang-nhan" }),
  ]);
  await ghiNhatKy(ai, `sao chép danh sách ${ds.length} email nhận tin`);
  return { ds: ds.map((n) => n._id), tong };
}

/** Huỷ nhận tin thay khách (khách yêu cầu qua điện thoại, email). Xoá mềm: chỉ đổi trạng thái. */
export async function huyNhanTin(email: string, ai: string): Promise<string> {
  const e = email.trim().toLowerCase();
  const r = await bang().nhanTin.updateOne({ _id: e, trangThai: { $ne: "da-huy" } }, { $set: { trangThai: "da-huy", huyLuc: new Date() } });
  if (!r.matchedCount) throw notFound("Email này đã huỷ hoặc không có trong danh sách.");
  await ghiNhatKy(ai, `huỷ nhận tin thay khách: ${e}`);
  return `Đã huỷ nhận tin cho ${e}.`;
}
