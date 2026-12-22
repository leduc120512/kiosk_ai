import type { ChuWeb, DanhSachWeb, DongDanhSach, TrangWeb } from "@kiosk-ai/shared/types";
import { boDau, loiChuWeb } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";
import { badRequest, notFound } from "../../lib/http.js";
import { thoatRegex } from "../website-chung/truy-van.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";

/*
 * Nội dung web: trang > section > ô chữ, danh sách lặp. Sửa là ghi nháp (banNhap), xuất bản thì chép nháp sang giaTri.
 * Web chỉ đọc giaTri, nên nháp không lên web tới khi xuất bản.
 */

export interface TrangTomTat {
  id: string;
  ten: string;
  soO: number;
  soSua: number;
}

/** Danh sách trang cho cột trái: số ô chữ, số chỗ sửa chưa xuất bản. */
export async function dsTrang(trang: { limit: number; offset: number }): Promise<{ ds: TrangTomTat[]; tong: number }> {
  const b = bang();
  const [ds, tong, demO, demSua, demDs] = await Promise.all([
    b.trangWeb.find({}, { projection: { ten: 1, thuTu: 1 } }).sort({ thuTu: 1 }).skip(trang.offset).limit(trang.limit).toArray(),
    b.trangWeb.countDocuments(),
    b.chuWeb.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$trang", n: { $sum: 1 } } }]).toArray(),
    b.chuWeb.aggregate<{ _id: string; n: number }>([{ $match: { banNhap: { $ne: null } } }, { $group: { _id: "$trang", n: { $sum: 1 } } }]).toArray(),
    b.danhSachWeb.aggregate<{ _id: string; n: number }>([{ $match: { banNhap: { $ne: null } } }, { $group: { _id: "$trang", n: { $sum: 1 } } }]).toArray(),
  ]);
  const tim = (d: { _id: string; n: number }[], id: string) => d.find((x) => x._id === id)?.n ?? 0;
  return { ds: ds.map((t) => ({ id: t._id, ten: t.ten, soO: tim(demO, t._id), soSua: tim(demSua, t._id) + tim(demDs, t._id) })), tong };
}

/** Một trang đủ section, ô chữ, danh sách lặp (để sửa). */
export async function trangDayDu(id: string): Promise<{ trang: TrangWeb; chu: ChuWeb[]; danhSach: DanhSachWeb[] }> {
  const b = bang();
  const trang = await b.trangWeb.findOne({ _id: id });
  if (!trang) throw notFound("Không có trang này.");
  const [chu, danhSach] = await Promise.all([b.chuWeb.find({ trang: id }).sort({ thuTu: 1 }).toArray(), b.danhSachWeb.find({ trang: id }).toArray()]);
  return { trang, chu, danhSach };
}

export interface KetQuaTim {
  trang: string;
  tenTrang: string;
  section: string;
  tenSection: string;
  o: ChuWeb[];
}

/** Số ô tối đa một lần tìm. */
export const TIM_TOI_DA = 80;

/** Tìm chữ trên toàn web: không phân biệt dấu, hoa thường; đủ mọi từ. Tối đa 80 ô, gom theo trang > section. */
export async function timChu(q: string): Promise<{ ds: KetQuaTim[]; tong: number }> {
  const tu = boDau(q).split(/\s+/).filter(Boolean);
  if (!tu.length) return { ds: [], tong: 0 };
  const b = bang();
  const loc = { $and: tu.map((t) => ({ timKiem: { $regex: thoatRegex(t) } })) };
  const [o, trang] = await Promise.all([b.chuWeb.find(loc).limit(TIM_TOI_DA).toArray(), b.trangWeb.find({}).sort({ thuTu: 1 }).toArray()]);
  const ds: KetQuaTim[] = [];
  for (const t of trang)
    for (const s of t.section) {
      const cua = o.filter((x) => x.trang === t._id && x.section === s.id).sort((a, c) => a.thuTu - c.thuTu);
      if (cua.length) ds.push({ trang: t._id, tenTrang: t.ten, section: s.id, tenSection: s.ten, o: cua });
    }
  return { ds, tong: o.length };
}

/* ---------- Ô chữ ---------- */

/** Lưu nháp một ô chữ. Giống chữ đang chạy thì bỏ nháp. Phải giữ đủ chỗ {…} như chữ gốc. */
export async function luuChu(id: string, moi: string, ai: string): Promise<void> {
  const b = bang();
  const o = await b.chuWeb.findOne({ _id: id }, { projection: { goc: 1, giaTri: 1 } });
  if (!o) throw notFound("Không thấy ô chữ này.");
  const loi = loiChuWeb(o.goc, moi);
  if (loi) throw badRequest(loi);
  const banNhap = moi === o.giaTri ? null : moi;
  await b.chuWeb.updateOne({ _id: id }, { $set: { banNhap, timKiem: boDau(`${o.giaTri} ${banNhap ?? ""}`), suaBoi: ai, suaLuc: new Date() } });
}

/** Bỏ nháp một ô chữ, về chữ đang chạy. */
export async function hoanTacChu(id: string): Promise<void> {
  const b = bang();
  const o = await b.chuWeb.findOne({ _id: id }, { projection: { giaTri: 1 } });
  if (!o) throw notFound("Không thấy ô chữ này.");
  await b.chuWeb.updateOne({ _id: id }, { $set: { banNhap: null, timKiem: boDau(o.giaTri) } });
}

/* ---------- Danh sách lặp ---------- */

/** Lưu nháp một danh sách lặp. Chỉ giữ đúng các cột của danh sách, mọi ô là chuỗi; không cho mục trống hết. */
export async function luuDanhSach(id: string, dong: DongDanhSach[], ai: string): Promise<void> {
  const b = bang();
  const ds = await b.danhSachWeb.findOne({ _id: id }, { projection: { cot: 1, giaTri: 1 } });
  if (!ds) throw notFound("Không thấy danh sách này.");
  const sach = dong.map((r) => Object.fromEntries(ds.cot.map((c) => [c.k, typeof r[c.k] === "string" ? r[c.k] : ""])) as DongDanhSach);
  const trong = sach.findIndex((r) => ds.cot.every((c) => !(r[c.k] ?? "").trim()));
  if (trong >= 0) throw badRequest(`Mục ${trong + 1} đang trống hết. Điền hoặc xoá mục đó.`);
  const banNhap = JSON.stringify(sach) === JSON.stringify(ds.giaTri) ? null : sach;
  await b.danhSachWeb.updateOne({ _id: id }, { $set: { banNhap, suaBoi: ai, suaLuc: new Date() } });
}

export async function hoanTacDanhSach(id: string): Promise<void> {
  const kq = await bang().danhSachWeb.updateOne({ _id: id }, { $set: { banNhap: null } });
  if (!kq.matchedCount) throw notFound("Không thấy danh sách này.");
}

/* ---------- Xuất bản, bỏ mọi nháp ---------- */

/** Xuất bản mọi chỗ sửa ở Nội dung web. Còn ô chữ lỗi thì không xuất bản gì. Trả số chỗ đã xuất bản. */
export async function xuatBanNoiDung(ai: string): Promise<number> {
  const b = bang();
  const chu = await b.chuWeb.find({ banNhap: { $ne: null } }, { projection: { goc: 1, giaTri: 1, banNhap: 1 } }).toArray();
  const loi = chu.filter((o) => o.banNhap !== null && loiChuWeb(o.goc, o.banNhap));
  if (loi.length) throw badRequest(`${loi.length} ô chữ còn lỗi (ô có dòng đỏ). Sửa xong mới xuất bản được.`);
  const ds = await b.danhSachWeb.find({ banNhap: { $ne: null } }, { projection: { giaTri: 1, banNhap: 1 } }).toArray();
  const n = chu.length + ds.length;
  if (!n) throw badRequest("Không có chỗ sửa nào để xuất bản.");
  const luc = new Date();
  if (chu.length)
    await b.chuWeb.bulkWrite(
      chu.map((o) => ({ updateOne: { filter: { _id: o._id, banNhap: o.banNhap }, update: { $set: { giaTri: o.banNhap ?? o.giaTri, banNhap: null, timKiem: boDau(o.banNhap ?? o.giaTri), suaLuc: luc } } } })),
    );
  if (ds.length) await b.danhSachWeb.bulkWrite(ds.map((d) => ({ updateOne: { filter: { _id: d._id, banNhap: d.banNhap }, update: { $set: { giaTri: d.banNhap ?? d.giaTri, banNhap: null, suaLuc: luc } } } })));
  await ghiNhatKy(ai, `xuất bản ${n} chỗ sửa ở mục Trang`);
  return n;
}

/** Bỏ mọi chỗ sửa chưa xuất bản ở Nội dung web (web giữ nguyên chữ đang chạy). Trả số chỗ đã bỏ. */
export async function boNhapNoiDung(ai: string): Promise<number> {
  const b = bang();
  const chu = await b.chuWeb.find({ banNhap: { $ne: null } }, { projection: { giaTri: 1 } }).toArray();
  if (chu.length) await b.chuWeb.bulkWrite(chu.map((o) => ({ updateOne: { filter: { _id: o._id }, update: { $set: { banNhap: null, timKiem: boDau(o.giaTri) } } } })));
  const ds = await b.danhSachWeb.updateMany({ banNhap: { $ne: null } }, { $set: { banNhap: null } });
  const n = chu.length + ds.modifiedCount;
  await ghiNhatKy(ai, `bỏ ${n} chỗ sửa chưa xuất bản ở mục Trang`);
  return n;
}
