import type { Filter } from "mongodb";
import type { BaiVietLuu, TrangThaiBai } from "@kiosk-ai/shared/types";
import { chuBaiSchema } from "@kiosk-ai/shared/schema";
import { CHU_DE_BAI, KHOA_BIEU_TUONG, MAU_BIA, taoSlug } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";
import { DUONG_ANH_HOP_LE } from "../website-chung/kho-anh.js";
import { badRequest, conflict, notFound } from "../../lib/http.js";
import { conNguyen, kiemNen, suaNoiKhac } from "../website-chung/sua-noi-khac.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";
import type { BaiGui, LocBai, ViecBai } from "./website-bai-viet.schema.js";

const thoatRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Danh sách bài (không kèm nội dung). Tab "tat-ca" là mọi bài chưa xoá. Mới đăng lên trước. */
export async function dsBaiViet(loc: LocBai): Promise<{ ds: Omit<BaiVietLuu, "noiDung">[]; tong: number }> {
  const b = bang();
  const dk: Filter<BaiVietLuu> = loc.trangThai && loc.trangThai !== "tat-ca" ? { trangThai: loc.trangThai } : { trangThai: { $ne: "da-xoa" } };
  if (loc.chuDe) dk.chuDe = loc.chuDe;
  const t = loc.q.trim();
  if (t) {
    const re = { $regex: thoatRegex(t), $options: "i" };
    dk.$or = [{ tieuDe: re }, { slug: re }];
  }
  const [ds, tong] = await Promise.all([
    b.baiViet.find(dk, { projection: { noiDung: 0 } }).sort({ ngayDang: -1, _id: 1 }).skip(loc.offset).limit(loc.limit).toArray(),
    b.baiViet.countDocuments(dk),
  ]);
  return { ds, tong };
}

/** Số bài theo từng trạng thái, cộng "tat-ca" (mọi bài chưa xoá). */
export async function demBaiViet(): Promise<Record<string, number>> {
  const ds = await bang().baiViet.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$trangThai", n: { $sum: 1 } } }]).toArray();
  const ra: Record<string, number> = Object.fromEntries(ds.map((x) => [x._id, x.n]));
  ra["tat-ca"] = ds.filter((x) => x._id !== "da-xoa").reduce((a, x) => a + x.n, 0);
  return ra;
}

export async function motBai(id: string): Promise<BaiVietLuu> {
  const x = await bang().baiViet.findOne({ _id: id });
  if (!x) throw notFound("Không có bài viết này.");
  return x;
}

/**
 * Bài khác đang dùng đường dẫn này. Đường dẫn không được trùng slug hay id của bài khác (bài cũ vẫn mở được theo id).
 * Bài mới (`bo` null) thì không trùng bài nào, nếu không sẽ ghi đè lên bài đang có id bằng đường dẫn này.
 */
export function baiTrungDuongDan(slug: string, bo: string | null): Promise<Pick<BaiVietLuu, "_id" | "tieuDe"> | null> {
  const dk: Filter<BaiVietLuu> = { $or: [{ slug }, { _id: slug }], ...(bo ? { _id: { $ne: bo } } : {}) };
  return bang().baiViet.findOne(dk, { projection: { tieuDe: 1 } });
}

/**
 * Lưu bài. `idBai` null là bài mới (id lấy theo đường dẫn lúc tạo rồi giữ cố định; đổi đường dẫn chỉ đổi trường slug,
 * không xoá bản ghi). `dang`: true là đăng (hoặc cập nhật bài đang đăng), false là lưu nháp.
 */
export async function luuBai(idBai: string | null, g: BaiGui, dang: boolean, ai: string, nen?: string): Promise<{ id: string }> {
  // Ô đường dẫn trống thì sinh từ tiêu đề; đã gõ thì phải đúng luật, không tự sửa sau lưng người dùng.
  const chu = chuBaiSchema.safeParse({ tieuDe: g.tieuDe, slug: g.slug.trim() || taoSlug(g.tieuDe), tomTat: g.tomTat });
  if (!chu.success) throw badRequest(chu.error.issues[0]?.message ?? "Bài chưa hợp lệ.");
  const { tieuDe, slug, tomTat } = chu.data;
  const doan = g.noiDung
    .split(/\n\s*\n/)
    .map((d) => d.trim())
    .filter(Boolean);
  if (!CHU_DE_BAI.includes(g.chuDe)) throw badRequest("Chọn chuyên mục.");
  if (!(KHOA_BIEU_TUONG as readonly string[]).includes(g.bieuTuong) || !Object.hasOwn(MAU_BIA, g.mauBia)) throw badRequest("Ảnh bìa vẽ sẵn không đúng.");
  if (g.anh && !DUONG_ANH_HOP_LE.test(g.anh)) throw badRequest("Ảnh phải là ảnh .webp trong thư viện.");
  if (g.anh && !g.moTaAnh.trim()) throw badRequest("Có ảnh thì cần mô tả ảnh (alt) cho người khiếm thị và Google.");
  if (dang && !doan.length) throw badRequest("Bài chưa có nội dung.");
  if (dang && !tomTat) throw badRequest("Cần mô tả ngắn trước khi đăng (hiện ở danh sách tin và trên Google).");

  const b = bang();
  const cu = idBai ? await b.baiViet.findOne({ _id: idBai }) : null;
  if (idBai && !cu) throw notFound("Không còn bài này.");
  if (cu) kiemNen("Bài này", cu, nen);
  if (cu?.trangThai === "da-xoa") throw badRequest("Bài đã xóa: khôi phục trước khi sửa.");
  const id = cu?._id ?? slug;
  if (await baiTrungDuongDan(slug, cu ? id : null)) throw conflict(`Đường dẫn /${slug} đã có bài khác dùng.`);

  const trangThai: TrangThaiBai = dang ? "da-dang" : cu?.trangThai === "da-dang" ? "da-dang" : (cu?.trangThai ?? "nhap");
  const soChu = doan.join(" ").split(/\s+/).filter(Boolean).length;
  const moi: BaiVietLuu = {
    _id: id,
    slug,
    chuDe: g.chuDe,
    tieuDe,
    tomTat,
    noiDung: doan,
    anh: g.anh,
    moTaAnh: g.anh ? g.moTaAnh.trim() : "",
    bieuTuong: g.bieuTuong,
    mauBia: g.mauBia,
    phutDoc: Math.max(1, Math.round(soChu / 200)),
    noiBat: trangThai === "da-dang" && g.noiBat,
    khongIndex: g.khongIndex,
    // Chỉ giữ trường có giá trị: có mã YouTube thì web phát YouTube, bỏ tệp.
    ...(g.video
      ? {
          video: {
            ten: g.video.ten,
            ...(g.video.youtube ? { youtube: g.video.youtube } : { tep: g.video.tep }),
            anhBia: g.video.anhBia,
            thoiLuong: g.video.thoiLuong,
            ...(g.video.ghiChu ? { ghiChu: g.video.ghiChu } : {}),
          },
        }
      : {}),
    ngayDang: cu?.ngayDang && cu.trangThai === "da-dang" ? cu.ngayDang : dang ? new Date().toISOString() : (cu?.ngayDang ?? ""),
    tacGia: g.tacGia.trim() || ai,
    trangThai,
    luotXem: cu?.luotXem ?? 0,
    suaBoi: ai,
    suaLuc: new Date(),
  };
  if (cu) {
    try {
      const kq = await b.baiViet.replaceOne({ _id: id, ...conNguyen(cu) }, moi);
      if (!kq.matchedCount) throw suaNoiKhac("Bài này", undefined);
    } catch (e) {
      if ((e as { code?: number }).code === 11000) throw conflict(`Đường dẫn /${slug} đã có bài khác dùng.`);
      throw e;
    }
  } else {
    try {
      await b.baiViet.insertOne(moi);
    } catch (e) {
      // Hai người tạo cùng lúc một đường dẫn: chỉ mục duy nhất của slug chặn bản thứ hai.
      if ((e as { code?: number }).code === 11000) throw conflict(`Đường dẫn /${slug} đã có bài khác dùng.`);
      throw e;
    }
  }
  const viec = !cu ? (dang ? "đăng bài mới" : "viết bài nháp") : dang ? (cu.trangThai === "da-dang" ? "cập nhật bài" : "đăng bài") : "lưu nháp bài";
  await ghiNhatKy(ai, `${viec} “${tieuDe}”${cu && slug !== cu.slug ? ` (đổi đường dẫn /${cu.slug} → /${slug})` : ""}`);
  return { id };
}

const VIEC: Record<ViecBai, { tu: TrangThaiBai[]; sang: TrangThaiBai; ten: string }> = {
  dang: { tu: ["nhap", "an"], sang: "da-dang", ten: "đăng" },
  an: { tu: ["da-dang"], sang: "an", ten: "ẩn" },
  xoa: { tu: ["nhap", "da-dang", "an"], sang: "da-xoa", ten: "xóa" },
  "khoi-phuc": { tu: ["da-xoa"], sang: "nhap", ten: "khôi phục" },
};

/** Đổi trạng thái một hay nhiều bài (xoá là xoá mềm). Bài không hợp lệ cho việc này thì bỏ qua. */
export async function doiTrangThaiBai(dsId: string[], viec: ViecBai, ai: string): Promise<{ soBai: number; boQua: number }> {
  const v = VIEC[viec];
  const b = bang();
  const ids = [...new Set(dsId)];
  const ds = await b.baiViet.find({ _id: { $in: ids }, trangThai: { $in: v.tu } }, { projection: { tieuDe: 1, ngayDang: 1 } }).toArray();
  if (!ds.length) throw badRequest("Không có bài nào hợp lệ cho việc này.");
  const luc = new Date();
  for (const x of ds) {
    const set: Partial<BaiVietLuu> = { trangThai: v.sang, suaBoi: ai, suaLuc: luc };
    if (v.sang !== "da-dang") set.noiBat = false;
    if (v.sang === "da-dang" && !x.ngayDang) set.ngayDang = luc.toISOString();
    if (v.sang === "da-xoa") set.xoaLuc = luc;
    // Khôi phục thì bỏ dấu xoá.
    await b.baiViet.updateOne({ _id: x._id }, v.sang === "da-xoa" ? { $set: set } : { $set: set, $unset: { xoaLuc: "" } });
    await ghiNhatKy(ai, `${v.ten} bài “${x.tieuDe}”`);
  }
  return { soBai: ds.length, boQua: ids.length - ds.length };
}

/** Ghim, bỏ ghim Nổi bật (chỉ bài đang đăng). Trả trạng thái ghim mới. */
export async function ghimBai(id: string, ai: string): Promise<{ noiBat: boolean }> {
  const b = bang();
  const x = await b.baiViet.findOne({ _id: id, trangThai: "da-dang" }, { projection: { noiBat: 1, tieuDe: 1 } });
  if (!x) throw badRequest("Chỉ ghim được bài đang đăng.");
  const noiBat = !x.noiBat;
  await b.baiViet.updateOne({ _id: id }, { $set: { noiBat, suaBoi: ai, suaLuc: new Date() } });
  await ghiNhatKy(ai, `${noiBat ? "ghim" : "bỏ ghim"} Nổi bật bài “${x.tieuDe}”`);
  return { noiBat };
}
