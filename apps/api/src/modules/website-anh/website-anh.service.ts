import type { Filter } from "mongodb";
import type { AnhLuu, ChoDungAnh } from "@kiosk-ai/shared/types";
import { taoSlug, TIEN_TO_KHO_ANH } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";
import { ANH_TRONG_CODE, docTepKhoAnh, ghiTepAnh, laDuongKhoAnh } from "../website-chung/kho-anh.js";
import { kichThuocWebp, laWebp } from "../website-chung/webp.js";
import { AppError, badRequest, conflict, notFound } from "../../lib/http.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";
import type { LocAnh } from "./website-anh.schema.js";

/** Luật ảnh của web (CLAUDE.md luật 5): chỉ .webp, mỗi tệp dưới 1 MB. */
export const ANH_TOI_DA = 1024 * 1024;

const thoatRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Đường dẫn ảnh trong dữ liệu: ảnh giao diện /images/... hoặc ảnh tải lên /kho-anh/... */
const RE_ANH = /\/(?:images|kho-anh)\/[\w/-]+\.webp/g;

/** Phần của màn sửa giải pháp, chính sách có chứa trường này (mã tab ở trang quản trị). */
const TAB_GIAI_PHAP = (khoa: string) => (khoa === "video" || khoa === "anh" ? "video" : "banner");
const TAB_CHINH_SACH = (khoa: string, i: number) => (khoa === "muc" ? `muc-${i + 1}` : "dau-trang");

/** Mỗi ảnh đang được dùng ở đâu: dữ liệu web (chữ, danh sách, giải pháp, chính sách, bài viết) và code web. */
export async function noiDungAnh(): Promise<Map<string, ChoDungAnh[]>> {
  const b = bang();
  const [chu, ds, gp, cs, bv, trang, viTri] = await Promise.all([
    b.chuWeb
      .find({ $or: [{ giaTri: { $regex: "/(images|kho-anh)/" } }, { banNhap: { $regex: "/(images|kho-anh)/" } }] }, { projection: { trang: 1, section: 1, giaTri: 1, banNhap: 1 } })
      .toArray(),
    b.danhSachWeb.find({}, { projection: { trang: 1, section: 1, giaTri: 1, banNhap: 1 } }).toArray(),
    b.giaiPhap.find({}, { projection: { giaTri: 1, banNhap: 1 } }).sort({ thuTu: 1 }).toArray(),
    b.chinhSach.find({}, { projection: { giaTri: 1, banNhap: 1 } }).sort({ thuTu: 1 }).toArray(),
    b.baiViet.find({ trangThai: { $ne: "da-xoa" } }, { projection: { anh: 1, tieuDe: 1, slug: 1, trangThai: 1, "video.anhBia": 1 } }).toArray(),
    b.trangWeb.find({}, { projection: { ten: 1, url: 1 } }).toArray(),
    b.viTri.findOne({ trangThai: "dang-tuyen" }, { projection: { _id: 1 } }),
  ]);
  // Trang dạng [slug]: lấy một mục đang hiện làm ví dụ, không có mục nào thì không có link xem.
  const mau: Record<string, string | undefined> = {
    "/giai-phap/[slug]": gp[0]?._id,
    "/tin-tuc/[slug]": bv.find((x) => x.trangThai === "da-dang")?.slug,
    "/tuyen-dung/[slug]": viTri?._id,
    "/[chinh-sach]": cs[0]?._id,
  };
  const duongXem = (url: string): string | null => {
    if (!url.includes("[")) return url || null;
    const slug = mau[url];
    return slug ? url.replace(/\[[^\]]+\]/, slug) : null;
  };
  const tenTrang = new Map(trang.map((t) => [t._id, t]));
  const m = new Map<string, ChoDungAnh[]>();
  const ghi = (chuoi: string, cho: ChoDungAnh) => {
    for (const x of new Set(chuoi.match(RE_ANH) ?? [])) {
      const cu = m.get(x) ?? [];
      if (!cu.some((c) => c.ten === cho.ten && c.sua === cho.sua)) m.set(x, [...cu, cho]);
    }
  };
  /** Bản đang chạy, rồi bản nháp (chỉ ảnh mới có ở bản nháp: web chưa hiện nên không có link xem). */
  const ghiHaiBan = (chay: unknown, nhap: unknown, cho: ChoDungAnh) => {
    const dangChay = JSON.stringify(chay) ?? "";
    ghi(dangChay, cho);
    const co = new Set(dangChay.match(RE_ANH) ?? []);
    const moi = ((nhap ? JSON.stringify(nhap) : "").match(RE_ANH) ?? []).filter((x) => !co.has(x));
    ghi(moi.join(" "), { ...cho, ten: `${cho.ten} (bản nháp)`, xem: null });
  };
  for (const c of [...chu, ...ds]) {
    const t = tenTrang.get(c.trang);
    ghiHaiBan(c.giaTri, c.banNhap, { ten: `Trang › ${t?.ten ?? c.trang}`, xem: duongXem(t?.url || "/"), sua: `/noi-dung/${c.trang}#sec-${c.section}` });
  }
  /** Bản ghi có nháp: dò từng trường để link sửa mở đúng phần. */
  const ghiBanGhi = (chay: object, nhap: object | null, cho: ChoDungAnh, tab: (khoa: string, i: number) => string) => {
    const n = nhap as Record<string, unknown> | null;
    const c = chay as Record<string, unknown>;
    for (const k of new Set([...Object.keys(c), ...Object.keys(n ?? {})])) {
      const v = c[k];
      const vn = n?.[k];
      const so = Math.max(Array.isArray(v) ? v.length : 1, Array.isArray(vn) ? vn.length : 1);
      for (let i = 0; i < so; i++) ghiHaiBan(Array.isArray(v) ? v[i] : v, Array.isArray(vn) ? vn[i] : vn, { ...cho, sua: `${cho.sua}#${tab(k, i)}` });
    }
  };
  for (const g of gp) ghiBanGhi(g.giaTri, g.banNhap, { ten: `Giải pháp › ${g.giaTri.ten}`, xem: `/giai-phap/${g._id}`, sua: `/giai-phap/${g._id}` }, TAB_GIAI_PHAP);
  for (const c of cs) ghiBanGhi(c.giaTri, c.banNhap, { ten: `Chính sách › ${c.giaTri.ten}`, xem: `/${c._id}`, sua: `/chinh-sach/${c._id}` }, TAB_CHINH_SACH);
  // Ảnh bìa và ảnh chờ video của bài.
  for (const x of bv) ghi(`${x.anh} ${x.video?.anhBia ?? ""}`, { ten: `Bài viết › ${x.tieuDe}`, xem: x.trangThai === "da-dang" ? `/tin-tuc/${x.slug}` : null, sua: `/bai-viet/${x._id}` });
  // Ảnh code web dùng thẳng: kê sẵn trong data/anh-web.json (ke-web), backend không đọc thư mục code web.
  for (const [x, cho] of ANH_TRONG_CODE) for (const c of cho) ghi(x, { ten: `${c.ten} (trong code)`, xem: duongXem(c.url), sua: null });
  return m;
}

export type AnhKemNoiDung = AnhLuu & { dung: ChoDungAnh[] };

/** Ảnh chưa có mô tả: alt trống, chỉ có dấu cách, hoặc bản ghi cũ không có trường này. */
const THIEU_MO_TA = { $not: /\S/ };

/** Một trang ảnh trong thư viện (chưa xoá), mỗi ảnh kèm danh sách chỗ đang dùng. */
export async function dsAnhTrang(loc: LocAnh): Promise<{ ds: AnhKemNoiDung[]; tong: number }> {
  const b = bang();
  const dk: Filter<AnhLuu> = { xoaLuc: { $exists: false } };
  if (loc.thuMuc) dk.thuMuc = loc.thuMuc;
  if (loc.thieuMoTa) dk.alt = THIEU_MO_TA;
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

/** Số ảnh (chưa xoá) theo từng thư mục, cộng tổng, số ảnh chưa có mô tả. */
export async function demThuMuc(): Promise<{ tong: number; thieuMoTa: number; thuMuc: { ten: string; so: number }[] }> {
  const b = bang();
  const [ds, thieuMoTa] = await Promise.all([
    b.anh.aggregate<{ _id: string; n: number }>([{ $match: { xoaLuc: { $exists: false } } }, { $group: { _id: "$thuMuc", n: { $sum: 1 } } }, { $sort: { _id: 1 } }]).toArray(),
    b.anh.countDocuments({ xoaLuc: { $exists: false }, alt: THIEU_MO_TA }),
  ]);
  return { tong: ds.reduce((a, x) => a + x.n, 0), thieuMoTa, thuMuc: ds.map((x) => ({ ten: x._id, so: x.n })) };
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
 * Tải ảnh lên kho ảnh của backend (bảng web_kho_anh), đường dẫn `/kho-anh/<thư mục>/<tên>.webp`. Không bao giờ ghi đè tệp đã có:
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
    if (!laDuongKhoAnh(duong)) throw badRequest("Đường dẫn ảnh không hợp lệ.");
    // Đường dẫn đã có thì thử tên kế tiếp, không ghi đè (kể cả hai lần tải cùng lúc).
    if (await ghiTepAnh(duong, t.du)) break;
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
  if (dung.length) throw conflict(`Ảnh đang dùng ở ${dung.length} chỗ (${dung.slice(0, 2).map((d) => d.ten).join("; ")}). Thay ảnh ở đó trước.`);
  const r = await bang().anh.updateOne({ _id: duong, xoaLuc: { $exists: false } }, { $set: { xoaLuc: new Date() } });
  if (!r.matchedCount) throw notFound("Không còn ảnh này.");
  await ghiNhatKy(ai, `xoá ảnh ${duong} khỏi thư viện (xoá mềm, tệp vẫn giữ)`);
}

/** Đọc tệp ảnh tải lên theo đường dẫn `/kho-anh/...webp`. Null nếu đường dẫn sai khuôn hoặc không có tệp. */
export async function docTepAnh(duong: string): Promise<Buffer | null> {
  const b = await docTepKhoAnh(duong);
  return b && laWebp(b) ? b : null;
}
