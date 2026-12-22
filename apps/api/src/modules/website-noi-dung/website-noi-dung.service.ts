import { ObjectId } from "mongodb";
import type { ChoSua, ChuWeb, DanhSachWeb, DongDanhSach, TrangWeb } from "@kiosk-ai/shared/types";
import { boDau, loiChuWeb, loiDanhSach } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";
import { suaNoiKhac } from "../website-chung/sua-noi-khac.js";
import { khoiPhucBanGhi } from "../website-ban-ghi/website-ban-ghi.service.js";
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

/** Lưu nháp một ô chữ. Giống chữ đang chạy thì bỏ nháp. Phải giữ đủ chỗ {…} như chữ gốc. `nen`: chữ người dùng thấy lúc bắt đầu sửa. */
export async function luuChu(id: string, moi: string, ai: string, nen?: string): Promise<void> {
  const b = bang();
  const o = await b.chuWeb.findOne({ _id: id }, { projection: { goc: 1, nhan: 1, giaTri: 1, banNhap: 1, suaBoi: 1 } });
  if (!o) throw notFound("Không thấy ô chữ này.");
  const loi = loiChuWeb(o.goc, moi, { nhan: o.nhan, dangChay: o.giaTri });
  if (loi) throw badRequest(loi);
  const hienCo = o.banNhap ?? o.giaTri;
  if (nen !== undefined && nen !== hienCo && moi !== hienCo) throw suaNoiKhac("Ô này", o.suaBoi);
  const banNhap = moi === o.giaTri ? null : moi;
  // Chỉ ghi khi ô còn đúng như lúc đọc: hai nơi lưu cùng một lúc thì nơi sau nhận câu báo.
  const kq = await b.chuWeb.updateOne({ _id: id, giaTri: o.giaTri, banNhap: o.banNhap }, { $set: { banNhap, timKiem: boDau(`${o.giaTri} ${banNhap ?? ""}`), suaBoi: ai, suaLuc: new Date() } });
  if (!kq.matchedCount) throw suaNoiKhac("Ô này", undefined);
}

/** Bỏ nháp một ô chữ, về chữ đang chạy. */
export async function hoanTacChu(id: string): Promise<void> {
  const b = bang();
  const o = await b.chuWeb.findOne({ _id: id }, { projection: { giaTri: 1 } });
  if (!o) throw notFound("Không thấy ô chữ này.");
  await b.chuWeb.updateOne({ _id: id }, { $set: { banNhap: null, timKiem: boDau(o.giaTri) } });
}

/* ---------- Danh sách lặp ---------- */

/** Chỉ giữ đúng các cột của danh sách, mọi ô là chuỗi, khoá theo thứ tự cột (để so được hai bản). */
const sachDong = (cot: DanhSachWeb["cot"], dong: DongDanhSach[]): DongDanhSach[] => dong.map((r) => Object.fromEntries(cot.map((c) => [c.k, typeof r[c.k] === "string" ? r[c.k] : ""])) as DongDanhSach);

/** Lưu nháp một danh sách lặp: không rỗng, không có mục trống hết, đúng độ dài. `nen`: danh sách người dùng thấy lúc bắt đầu sửa. */
export async function luuDanhSach(id: string, dong: DongDanhSach[], ai: string, nen?: DongDanhSach[]): Promise<void> {
  const b = bang();
  const ds = await b.danhSachWeb.findOne({ _id: id }, { projection: { cot: 1, cotNhieuDong: 1, giaTri: 1, banNhap: 1, suaBoi: 1 } });
  if (!ds) throw notFound("Không thấy danh sách này.");
  const chuoi = (d: DongDanhSach[]) => JSON.stringify(sachDong(ds.cot, d));
  const sach = sachDong(ds.cot, dong);
  const loi = loiDanhSach(ds, sach);
  if (loi) throw badRequest(loi);
  const hienCo = chuoi(ds.banNhap ?? ds.giaTri);
  if (nen && chuoi(nen) !== hienCo && JSON.stringify(sach) !== hienCo) throw suaNoiKhac("Danh sách này", ds.suaBoi);
  const banNhap = JSON.stringify(sach) === chuoi(ds.giaTri) ? null : sach;
  const kq = await b.danhSachWeb.updateOne({ _id: id, giaTri: ds.giaTri, banNhap: ds.banNhap }, { $set: { banNhap, suaBoi: ai, suaLuc: new Date() } });
  if (!kq.matchedCount) throw suaNoiKhac("Danh sách này", undefined);
}

export async function hoanTacDanhSach(id: string): Promise<void> {
  const kq = await bang().danhSachWeb.updateOne({ _id: id }, { $set: { banNhap: null } });
  if (!kq.matchedCount) throw notFound("Không thấy danh sách này.");
}

/* ---------- Xuất bản, bỏ mọi nháp ---------- */

/** Mọi chỗ sửa chưa xuất bản, xếp theo thứ tự trang, phần trên web; kèm chữ đang chạy và chữ mới để người dùng xem trước khi xuất bản. */
export async function choXuatBan(): Promise<ChoSua[]> {
  const b = bang();
  const [trang, chu, ds] = await Promise.all([
    b.trangWeb.find({}, { projection: { ten: 1, thuTu: 1, "section.id": 1, "section.ten": 1 } }).sort({ thuTu: 1 }).toArray(),
    b.chuWeb.find({ banNhap: { $ne: null } }, { projection: { trang: 1, section: 1, thuTu: 1, giaTri: 1, banNhap: 1 } }).sort({ thuTu: 1 }).toArray(),
    b.danhSachWeb.find({ banNhap: { $ne: null } }, { projection: { trang: 1, section: 1, cot: 1, giaTri: 1, banNhap: 1 } }).toArray(),
  ]);
  return trang.flatMap((t) =>
    t.section.flatMap((s) => {
      const noi = `${t.ten} › ${s.ten}`;
      const cua = (x: { trang: string; section: string }) => x.trang === t._id && x.section === s.id;
      return [
        ...chu.filter(cua).map((o): ChoSua => ({ id: o._id, trang: t._id, noi, cu: o.giaTri, moi: o.banNhap ?? o.giaTri })),
        ...ds.filter(cua).map((d): ChoSua => ({ id: d._id, trang: t._id, noi: `${noi} (danh sách)`, cu: d.giaTri, moi: d.banNhap ?? d.giaTri, cot: d.cot })),
      ];
    }),
  );
}

/** Xuất bản các chỗ sửa đã chọn. Còn chỗ lỗi trong số đó thì không xuất bản gì. Nhật ký giữ chữ cũ, chữ mới từng chỗ. Trả số chỗ đã xuất bản. */
export async function xuatBanNoiDung(ids: string[], ai: string): Promise<number> {
  const b = bang();
  const chon = new Set(ids);
  const cho = (await choXuatBan()).filter((c) => chon.has(c.id));
  if (!cho.length) throw badRequest("Không có chỗ sửa nào để xuất bản.");
  const daChon = { _id: { $in: cho.map((c) => c.id) } };
  const [chu, ds] = await Promise.all([
    b.chuWeb.find(daChon, { projection: { goc: 1, nhan: 1, giaTri: 1, banNhap: 1 } }).toArray(),
    b.danhSachWeb.find(daChon, { projection: { cot: 1, cotNhieuDong: 1, giaTri: 1, banNhap: 1 } }).toArray(),
  ]);
  const loi = [
    ...chu.map((o) => ({ id: o._id, loi: o.banNhap === null ? null : loiChuWeb(o.goc, o.banNhap, { nhan: o.nhan, dangChay: o.giaTri }) })),
    ...ds.map((d) => ({ id: d._id, loi: d.banNhap === null ? null : loiDanhSach(d, d.banNhap) })),
  ].filter((x) => x.loi);
  if (loi.length) throw badRequest(`Còn ${loi.length} chỗ lỗi nên chưa xuất bản gì. ${cho.find((c) => c.id === loi[0]?.id)?.noi ?? ""}: ${loi[0]?.loi}`);

  const luc = new Date();
  // Điều kiện banNhap: chỗ vừa được sửa tiếp thì để lại bản nháp, không đưa lên thứ người dùng chưa xem.
  const nhapDaXem = new Map(cho.map((c) => [c.id, c.moi]));
  const xong = new Set<string>();
  await Promise.all([
    ...chu.map(async (o) => {
      const moi = nhapDaXem.get(o._id);
      if (typeof moi !== "string") return;
      const kq = await b.chuWeb.updateOne({ _id: o._id, banNhap: moi }, { $set: { giaTri: moi, banNhap: null, timKiem: boDau(moi), suaLuc: luc } });
      if (kq.modifiedCount) xong.add(o._id);
    }),
    ...ds.map(async (d) => {
      const moi = nhapDaXem.get(d._id);
      if (!Array.isArray(moi)) return;
      const kq = await b.danhSachWeb.updateOne({ _id: d._id, banNhap: moi }, { $set: { giaTri: moi, banNhap: null, suaLuc: luc } });
      if (kq.modifiedCount) xong.add(d._id);
    }),
  ]);
  const daLen = cho.filter((c) => xong.has(c.id));
  if (!daLen.length) throw badRequest("Các chỗ này vừa được sửa hoặc xuất bản ở nơi khác. Mở lại danh sách để xem.");
  const tenTrang = [...new Set(daLen.map((c) => c.noi.split(" › ")[0]))].join(", ");
  await ghiNhatKy(ai, `xuất bản ${daLen.length} chỗ sửa ở mục Trang (${tenTrang})`, daLen);
  return daLen.length;
}

/**
 * Đưa chữ cũ của một lần xuất bản về bản nháp để xem lại rồi xuất bản (không đổi web ngay).
 * Chỗ đang có nháp khác, hoặc không còn trong web thì bỏ qua. Trả câu báo.
 */
export async function khoiPhuc(nhatKyId: string, ai: string): Promise<string> {
  const b = bang();
  const l = await b.nhatKy.findOne({ _id: new ObjectId(nhatKyId) }, { projection: { chiTiet: 1, banCu: 1 } });
  if (l?.banCu) return khoiPhucBanGhi(l.banCu, ai);
  if (!l?.chiTiet?.length) throw notFound("Lần này không lưu chữ cũ nên không khôi phục được.");
  const luc = new Date();
  let xong = 0;
  let dangNhap = 0;
  let boQua = 0;
  for (const c of l.chiTiet) {
    if (typeof c.cu === "string") {
      const o = await b.chuWeb.findOne({ _id: c.id }, { projection: { goc: 1, giaTri: 1, banNhap: 1 } });
      // Chữ cũ từng chạy trên web nên không xét lại độ dài.
      if (!o || o.giaTri === c.cu || loiChuWeb(o.goc, c.cu, { dangChay: c.cu })) boQua++;
      else if (o.banNhap !== null) dangNhap++;
      else xong += (await b.chuWeb.updateOne({ _id: c.id, banNhap: null }, { $set: { banNhap: c.cu, timKiem: boDau(`${o.giaTri} ${c.cu}`), suaBoi: ai, suaLuc: luc } })).modifiedCount;
    } else {
      const d = await b.danhSachWeb.findOne({ _id: c.id }, { projection: { cot: 1, cotNhieuDong: 1, giaTri: 1, banNhap: 1 } });
      if (!d || JSON.stringify(d.giaTri) === JSON.stringify(c.cu) || loiDanhSach(d, c.cu)) boQua++;
      else if (d.banNhap !== null) dangNhap++;
      else xong += (await b.danhSachWeb.updateOne({ _id: c.id, banNhap: null }, { $set: { banNhap: c.cu, suaBoi: ai, suaLuc: luc } })).modifiedCount;
    }
  }
  const them = [dangNhap ? `${dangNhap} chỗ đang có bản nháp khác nên giữ nguyên` : "", boQua ? `${boQua} chỗ không cần hoặc không còn khôi phục được` : ""].filter(Boolean).join("; ");
  if (!xong) throw badRequest(`Không khôi phục chỗ nào: ${them}.`);
  await ghiNhatKy(ai, `đưa chữ cũ của ${xong} chỗ ở mục Trang về bản nháp`);
  return `Đã đưa chữ cũ của ${xong} chỗ về bản nháp${them ? ` (${them})` : ""}. Vào mục Trang xem lại rồi xuất bản.`;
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
