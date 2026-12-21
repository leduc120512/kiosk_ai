import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Filter } from "mongodb";
import type { AnhLuu } from "@kiosk-ai/shared/types";
import { taoSlug, TIEN_TO_KHO_ANH } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";
import { ANH_TRONG_CODE, tepTrongKho } from "../website-chung/kho-anh.js";
import { kichThuocWebp, laWebp } from "../website-chung/webp.js";
import { AppError, badRequest, conflict, notFound } from "../../lib/http.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";
import type { LocAnh } from "./website-anh.schema.js";

/** Luật ảnh của web (CLAUDE.md luật 5): chỉ .webp, mỗi tệp dưới 1 MB. */
export const ANH_TOI_DA = 1024 * 1024;

const thoatRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Đường dẫn ảnh trong dữ liệu: ảnh giao diện /images/... hoặc ảnh tải lên /kho-anh/... */
const RE_ANH = /\/(?:images|kho-anh)\/[\w/-]+\.webp/g;

/** Mỗi ảnh đang được dùng ở đâu: dữ liệu web (chữ, danh sách, giải pháp, chính sách, bài viết) và code web. */
export async function noiDungAnh(): Promise<Map<string, string[]>> {
  const b = bang();
  const [chu, ds, gp, cs, bv, trang] = await Promise.all([
    b.chuWeb.find({ $or: [{ giaTri: { $regex: "/(images|kho-anh)/" } }, { banNhap: { $regex: "/(images|kho-anh)/" } }] }, { projection: { trang: 1, giaTri: 1, banNhap: 1 } }).toArray(),
    b.danhSachWeb.find({}, { projection: { trang: 1, giaTri: 1, banNhap: 1 } }).toArray(),
    b.giaiPhap.find({}, { projection: { giaTri: 1, banNhap: 1 } }).toArray(),
    b.chinhSach.find({}, { projection: { giaTri: 1, banNhap: 1 } }).toArray(),
    b.baiViet.find({ trangThai: { $ne: "da-xoa" } }, { projection: { anh: 1, tieuDe: 1, "video.anhBia": 1 } }).toArray(),
    b.trangWeb.find({}, { projection: { ten: 1 } }).toArray(),
  ]);
  const tenTrang = new Map(trang.map((t) => [t._id, t.ten]));
  const m = new Map<string, Set<string>>();
  const ghi = (chuoi: string, noi: string) => {
    for (const x of chuoi.match(RE_ANH) ?? []) {
      if (!m.has(x)) m.set(x, new Set());
      m.get(x)?.add(noi);
    }
  };
  for (const c of chu) ghi(`${c.giaTri} ${c.banNhap ?? ""}`, `Trang web › ${tenTrang.get(c.trang) ?? c.trang}`);
  for (const d of ds) ghi(JSON.stringify([d.giaTri, d.banNhap]), `Trang web › ${tenTrang.get(d.trang) ?? d.trang}`);
  for (const g of gp) ghi(JSON.stringify([g.giaTri, g.banNhap]), `Giải pháp › ${g.giaTri.ten}`);
  for (const c of cs) ghi(JSON.stringify([c.giaTri, c.banNhap]), `Chính sách › ${c.giaTri.ten}`);
  // Ảnh bìa và ảnh chờ video của bài.
  for (const x of bv) ghi(`${x.anh} ${x.video?.anhBia ?? ""}`, `Bài viết › ${x.tieuDe}`);
  // Ảnh code web dùng thẳng: kê sẵn trong data/anh-web.json (ke-web), backend không đọc thư mục code web.
  for (const x of ANH_TRONG_CODE) {
    if (!m.has(x)) m.set(x, new Set());
    m.get(x)?.add("Code web (sửa trong code)");
  }
  return new Map([...m].map(([k, v]) => [k, [...v]]));
}

export type AnhKemNoiDung = AnhLuu & { dung: string[] };

/** Một trang ảnh trong thư viện (chưa xoá), mỗi ảnh kèm danh sách chỗ đang dùng. */
export async function dsAnhTrang(loc: LocAnh): Promise<{ ds: AnhKemNoiDung[]; tong: number }> {
  const b = bang();
  const dk: Filter<AnhLuu> = { xoaLuc: { $exists: false } };
  if (loc.thuMuc) dk.thuMuc = loc.thuMuc;
  const t = loc.q.trim();
  if (t) {
    const re = { $regex: thoatRegex(t), $options: "i" };
    dk.$or = [{ ten: re }, { alt: re }];
  }
  const [ds, tong, dung] = await Promise.all([
    b.anh.find(dk).sort({ thuMuc: 1, ten: 1 }).skip(loc.offset).limit(loc.limit).toArray(),
    b.anh.countDocuments(dk),
    noiDungAnh(),
  ]);
  return { ds: ds.map((a) => ({ ...a, dung: dung.get(a.duong) ?? [] })), tong };
}

/** Số ảnh (chưa xoá) theo từng thư mục, cộng tổng. */
export async function demThuMuc(): Promise<{ tong: number; thuMuc: { ten: string; so: number }[] }> {
  const ds = await bang()
    .anh.aggregate<{ _id: string; n: number }>([{ $match: { xoaLuc: { $exists: false } } }, { $group: { _id: "$thuMuc", n: { $sum: 1 } } }, { $sort: { _id: 1 } }])
    .toArray();
  return { tong: ds.reduce((a, x) => a + x.n, 0), thuMuc: ds.map((x) => ({ ten: x._id, so: x.n })) };
}

/** Ảnh (chưa xoá) cho ô chọn ảnh, theo trang. */
export async function dsAnhChon(trang: { limit: number; offset: number }): Promise<{ ds: AnhLuu[]; tong: number }> {
  const b = bang();
  const dk: Filter<AnhLuu> = { xoaLuc: { $exists: false } };
  const [ds, tong] = await Promise.all([b.anh.find(dk).sort({ thuMuc: 1, ten: 1 }).skip(trang.offset).limit(trang.limit).toArray(), b.anh.countDocuments(dk)]);
  return { ds, tong };
}

export async function suaAlt(duong: string, alt: string, ai: string): Promise<void> {
  const r = await bang().anh.updateOne({ _id: duong, xoaLuc: { $exists: false } }, { $set: { alt: alt.trim().slice(0, 200) } });
  if (!r.matchedCount) throw notFound("Không còn ảnh này.");
  await ghiNhatKy(ai, `sửa mô tả ảnh ${duong}`);
}

export interface AnhTaiLen {
  tenTep: string;
  du: Buffer;
  thuMuc: string;
  alt: string;
}

/**
 * Tải ảnh lên kho ảnh của backend (ANH_DIR), đường dẫn `/kho-anh/<thư mục>/<tên>.webp`. Không bao giờ ghi đè tệp đã có:
 * trùng tên thì thêm -2, -3... Nhờ vậy địa chỉ một ảnh không đổi nội dung, web và trình duyệt giữ ảnh lâu được.
 */
export async function taiAnh(t: AnhTaiLen, ai: string): Promise<{ duong: string }> {
  const alt = t.alt.trim();
  const thuMuc = taoSlug(t.thuMuc) || "tai-len";
  if (!t.du.length) throw badRequest("Chọn một tệp ảnh.");
  if (!t.tenTep.toLowerCase().endsWith(".webp")) throw badRequest("Web chỉ dùng ảnh .webp. Đổi ảnh sang WebP (vd squoosh.app) rồi tải lại.");
  if (t.du.length > ANH_TOI_DA) throw new AppError(413, "TOO_LARGE", `Ảnh ${Math.round(t.du.length / 1024)} KB, quá 1 MB. Nén nhỏ lại rồi tải lên.`);
  if (!alt) throw badRequest("Cần mô tả ảnh (alt) cho người khiếm thị và Google.");
  if (!laWebp(t.du)) throw badRequest("Tệp không phải ảnh WebP thật (chỉ đổi đuôi).");

  const goc = taoSlug(t.tenTep.replace(/\.webp$/i, "")) || "anh";
  const tienTo = `${TIEN_TO_KHO_ANH}${thuMuc === "chung" ? "" : `${thuMuc}/`}`;
  let ten = "";
  let duong = "";
  for (let i = 1; ; i++) {
    if (i > 500) throw conflict("Đã có quá nhiều ảnh trùng tên này, đặt tên khác rồi tải lại.");
    ten = i === 1 ? `${goc}.webp` : `${goc}-${i}.webp`;
    duong = tienTo + ten;
    const dich = tepTrongKho(duong);
    if (!dich) throw badRequest("Đường dẫn ảnh không hợp lệ.");
    await mkdir(path.dirname(dich), { recursive: true });
    try {
      // "wx": tệp đã có thì báo lỗi, không ghi đè (kể cả hai lần tải cùng lúc).
      await writeFile(dich, t.du, { flag: "wx" });
      break;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
  }
  await bang().anh.updateOne(
    { _id: duong },
    { $set: { ten, duong, thuMuc, ...kichThuocWebp(t.du), kb: Math.round(t.du.length / 1024), alt: alt.slice(0, 200), luc: new Date() }, $unset: { xoaLuc: "" } },
    { upsert: true },
  );
  await ghiNhatKy(ai, `tải ảnh lên ${duong}`);
  return { duong };
}

/** Xoá mềm ảnh khỏi thư viện (tệp giữ nguyên). Ảnh đang dùng thì không cho xoá. */
export async function xoaAnh(duong: string, ai: string): Promise<void> {
  const dung = (await noiDungAnh()).get(duong) ?? [];
  if (dung.length) throw conflict(`Ảnh đang dùng ở ${dung.length} chỗ (${dung.slice(0, 2).join("; ")}). Thay ảnh ở đó trước.`);
  const r = await bang().anh.updateOne({ _id: duong, xoaLuc: { $exists: false } }, { $set: { xoaLuc: new Date() } });
  if (!r.matchedCount) throw notFound("Không còn ảnh này.");
  await ghiNhatKy(ai, `xoá ảnh ${duong} khỏi thư viện (xoá mềm, tệp vẫn giữ)`);
}

/** Đọc tệp ảnh tải lên theo đường dẫn `/kho-anh/...webp`. Null nếu đường dẫn sai, ra ngoài kho hoặc không có tệp. */
export async function docTepAnh(duong: string): Promise<Buffer | null> {
  const tep = tepTrongKho(duong);
  if (!tep) return null;
  try {
    const b = await readFile(tep);
    return laWebp(b) ? b : null;
  } catch {
    return null;
  }
}
