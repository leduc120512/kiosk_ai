import type { Collection } from "mongodb";
import type { BanGhiNoiDung, NhatKy, CauHinhSite, ChinhSach, GiaiPhap } from "@kiosk-ai/shared/types";
import { duGiaiPhap, loiBanGhi, loiDangVideo, loiThieuKhung, saiKhuon, soSanhBanGhi } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";
import { badRequest, notFound } from "../../lib/http.js";
import { conNguyen, kiemNen, suaNoiKhac } from "../website-chung/sua-noi-khac.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";

/*
 * Bản ghi có nháp, xuất bản, phiên bản: giải pháp, chính sách (_id là slug), thông tin chung (một bản ghi _id "site":
 * tên, liên hệ, menu, chân trang, SEO). Web chỉ đọc giaTri; sửa là ghi banNhap, xuất bản thì tăng phienBan.
 */

export const LOAI_BAN_GHI = ["giai-phap", "chinh-sach", "cau-hinh"] as const;
export type LoaiBanGhi = (typeof LOAI_BAN_GHI)[number];
type GiaTriBanGhi = GiaiPhap | ChinhSach | CauHinhSite;

const TEN_LOAI: Record<LoaiBanGhi, string> = { "giai-phap": "giải pháp", "chinh-sach": "chính sách", "cau-hinh": "thông tin chung, menu" };

/** Ba bảng cùng khuôn BanGhiNoiDung, chỉ khác kiểu giaTri. */
function bangCua(loai: LoaiBanGhi): Collection<BanGhiNoiDung<GiaTriBanGhi>> {
  const b = bang();
  const c = loai === "giai-phap" ? b.giaiPhap : loai === "chinh-sach" ? b.chinhSach : b.cauHinh;
  return c as unknown as Collection<BanGhiNoiDung<GiaTriBanGhi>>;
}

/** Bản ghi giải pháp lưu từ trước có thể thiếu ô khung hình (loaiKhung, anh, video...): điền đủ để form có ô, so khuôn không lệch. */
function du<T extends GiaTriBanGhi | null>(loai: LoaiBanGhi, g: T): T {
  return loai === "giai-phap" && g ? (duGiaiPhap(g as GiaiPhap) as unknown as T) : g;
}

type Loc = Parameters<Collection<BanGhiNoiDung<GiaTriBanGhi>>["updateOne"]>[0];

const LINK_NGOAI = /^https:\/\/\S+$/;
const LINK_TRONG = /^\/[\w\-/#?=&.]*$/;

/** Kiểm thông tin chung trước khi lưu (web dùng thẳng các ô này ở menu, chân trang, SEO). */
function loiCauHinh(c: CauHinhSite): string | null {
  if (!c.ten.trim() || !c.tenDayDu.trim()) return "Cần tên ngắn và tên đầy đủ.";
  if (c.moTa.length > 160) return "Mô tả chung (Google) tối đa 160 ký tự.";
  if (!/^https?:\/\/[^/\s]+$/.test(c.urlGoc)) return "Địa chỉ web phải dạng https://ten-mien.vn, không có dấu / ở cuối.";
  const l = c.lienHe;
  if (l.email && l.email !== "Điền sau" && !/^\S+@\S+\.\S+$/.test(l.email)) return "Email liên hệ chưa đúng.";
  if (l.zalo && !/^\d{9,11}$/.test(l.zalo)) return "Số Zalo chỉ gồm chữ số.";
  for (const [k, v] of Object.entries(l.mangXaHoi)) if (v && !LINK_NGOAI.test(v)) return `Link ${k} phải bắt đầu bằng https://.`;
  for (const m of [...c.menuChinh, ...c.chinhSach]) {
    if (!m.nhan.trim()) return "Mục menu, liên kết chân trang không để trống nhãn.";
    if (!LINK_TRONG.test(m.duongDan) && !LINK_NGOAI.test(m.duongDan)) return `Đường dẫn “${m.duongDan}” phải bắt đầu bằng / (trang trong web) hoặc https://.`;
  }
  if (c.menuChinh.length > 8) return "Menu chính tối đa 8 mục (dài hơn sẽ tràn trên máy tính).";
  return null;
}

/** Danh sách bản ghi một loại, theo thứ tự hiện trên web. */
export async function dsBanGhi(loai: LoaiBanGhi, trang: { limit: number; offset: number }) {
  const c = bangCua(loai);
  const [ds, tong] = await Promise.all([c.find({}).sort({ thuTu: 1, _id: 1 }).skip(trang.offset).limit(trang.limit).toArray(), c.countDocuments()]);
  return { ds: ds.map((x) => ({ ...x, giaTri: du(loai, x.giaTri), banNhap: du(loai, x.banNhap) })), tong };
}

export async function motBanGhi(loai: LoaiBanGhi, slug: string) {
  const bg = await bangCua(loai).findOne({ _id: slug });
  if (!bg) throw notFound(`Không thấy ${TEN_LOAI[loai]} này.`);
  return { ...bg, giaTri: du(loai, bg.giaTri), banNhap: du(loai, bg.banNhap) };
}

/**
 * Lưu nháp. Kiểm khuôn giống bản đang chạy (đủ ô, đúng kiểu), không đổi slug (đường dẫn đang có link trỏ tới),
 * thông tin chung thì kiểm thêm từng ô. Giống bản đang chạy thì bỏ nháp. Trả true nếu còn nháp.
 */
export async function luuBanNhap(loai: LoaiBanGhi, slug: string, gui: Record<string, unknown>, ai: string, nen?: string): Promise<boolean> {
  const c = bangCua(loai);
  const bg = await c.findOne({ _id: slug }, { projection: { giaTri: 1, suaLuc: 1, suaBoi: 1 } });
  if (!bg) throw notFound(`Không thấy ${TEN_LOAI[loai]} này.`);
  kiemNen("Bản này", bg, nen);
  const chay = du(loai, bg.giaTri);
  // Trang quản trị mở từ trước khi có ô mới thì gửi thiếu ô: điền như bản đang chạy.
  const moi = du(loai, gui as unknown as GiaTriBanGhi) as unknown as Record<string, unknown>;
  const sai = saiKhuon(moi, chay);
  if (sai) throw badRequest(`Ô “${sai}” sai kiểu hoặc bị thiếu.`);
  // Đã qua saiKhuon: cùng khuôn với bản đang chạy.
  const giaTri = moi as unknown as GiaTriBanGhi;
  if (loai === "cau-hinh") {
    const loi = loiCauHinh(giaTri as CauHinhSite);
    if (loi) throw badRequest(loi);
  } else if (moi.slug !== slug) throw badRequest("Không đổi đường dẫn (slug) ở đây: đường dẫn đang có link trỏ tới.");
  if (loai === "giai-phap") {
    const loi = loiDangVideo(duGiaiPhap(giaTri as GiaiPhap));
    if (loi) throw badRequest(loi);
  }
  const loiNd = loiBanGhi(moi, chay);
  if (loiNd) throw badRequest(loiNd);
  const banNhap = JSON.stringify(moi) === JSON.stringify(chay) ? null : giaTri;
  const kq = await c.updateOne({ _id: slug, ...conNguyen(bg) } as Loc, { $set: { banNhap, suaBoi: ai, suaLuc: new Date() } });
  if (!kq.matchedCount) throw suaNoiKhac("Bản này", undefined);
  return banNhap !== null;
}

/** Xuất bản nháp: thành bản đang chạy, tăng số phiên bản. Chính sách thì ghi ngày cập nhật. Trả số phiên bản mới. */
export async function xuatBan(loai: LoaiBanGhi, slug: string, ai: string, nen?: string): Promise<number> {
  const c = bangCua(loai);
  const bg = await c.findOne({ _id: slug });
  if (!bg) throw notFound(`Không thấy ${TEN_LOAI[loai]} này.`);
  kiemNen("Bản nháp", bg, nen);
  if (!bg.banNhap) throw badRequest("Không có thay đổi để xuất bản.");
  const nhap = du(loai, bg.banNhap);
  const chay = du(loai, bg.giaTri);
  const loi = (loai === "giai-phap" ? loiThieuKhung(duGiaiPhap(nhap as GiaiPhap)) : null) ?? loiBanGhi(nhap, chay);
  if (loi) throw badRequest(loi);
  // Ngày cập nhật theo giờ Việt Nam (toISOString là UTC: xuất bản trước 7 giờ sáng sẽ ghi thành hôm qua).
  const homNay = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const giaTri = loai === "chinh-sach" ? { ...(bg.banNhap as ChinhSach), capNhat: homNay } : nhap;
  const phienBan = bg.phienBan + 1;
  // Chỉ ghi khi bản ghi còn đúng như lúc đọc: người khác vừa lưu nháp mới hay vừa xuất bản thì báo, không ghi đè.
  const kq = await c.updateOne(
    { _id: slug, phienBan: bg.phienBan, banNhap: bg.banNhap } as Loc,
    { $set: { giaTri, banNhap: null, phienBan, xuatBanLuc: new Date(), xuatBanBoi: ai } },
  );
  if (!kq.modifiedCount) throw suaNoiKhac("Bản nháp", undefined);
  const doi = soSanhBanGhi(chay, giaTri).map((x, i) => ({ id: String(i), trang: slug, ...x }));
  await ghiNhatKy(ai, `xuất bản ${TEN_LOAI[loai]} “${giaTri.ten}” bản ${phienBan}`, doi, { loai, slug, giaTri: bg.giaTri });
  return phienBan;
}

/** Đưa bản trước một lần xuất bản về bản nháp để xem lại rồi xuất bản (web chưa đổi). Trả câu báo. */
export async function khoiPhucBanGhi(banCu: NonNullable<NhatKy["banCu"]>, ai: string): Promise<string> {
  const loai = LOAI_BAN_GHI.find((l) => l === banCu.loai);
  if (!loai) throw badRequest("Không khôi phục được bản này.");
  const c = bangCua(loai);
  const bg = await c.findOne({ _id: banCu.slug });
  if (!bg) throw notFound(`Không thấy ${TEN_LOAI[loai]} này.`);
  if (bg.banNhap) throw badRequest(`${bg.giaTri.ten} đang có bản nháp khác. Xuất bản hoặc bỏ bản nháp đó trước rồi khôi phục.`);
  const cu = du(loai, banCu.giaTri as GiaTriBanGhi);
  const chay = du(loai, bg.giaTri);
  if (!soSanhBanGhi(chay, cu).length) throw badRequest("Web đang chạy đúng bản này rồi.");
  const sai = saiKhuon(cu, chay);
  if (sai) throw badRequest("Bản cũ khác khuôn với web hiện nay nên không khôi phục được.");
  const kq = await c.updateOne({ _id: banCu.slug, ...conNguyen(bg) } as Loc, { $set: { banNhap: cu, suaBoi: ai, suaLuc: new Date() } });
  if (!kq.matchedCount) throw suaNoiKhac("Bản này", undefined);
  await ghiNhatKy(ai, `đưa bản cũ của ${TEN_LOAI[loai]} “${bg.giaTri.ten}” về bản nháp`);
  return `Đã đưa bản cũ của “${bg.giaTri.ten}” về bản nháp. Mở ra xem lại rồi xuất bản.`;
}

/** Bỏ nháp, giữ bản đang chạy. */
export async function boBanNhap(loai: LoaiBanGhi, slug: string, ai: string): Promise<void> {
  const kq = await bangCua(loai).updateOne({ _id: slug }, { $set: { banNhap: null, suaBoi: ai, suaLuc: new Date() } });
  if (!kq.matchedCount) throw notFound(`Không thấy ${TEN_LOAI[loai]} này.`);
}

/** Đổi thứ tự giải pháp với mục liền trên (huong -1) hoặc liền dưới (1): thứ tự trên menu, trang chủ, trang Giải pháp. */
export async function doiThuTuGiaiPhap(slug: string, huong: -1 | 1, ai: string): Promise<void> {
  const b = bang();
  const ds = await b.giaiPhap.find({}, { projection: { _id: 1, thuTu: 1, "giaTri.ten": 1 } }).sort({ thuTu: 1, _id: 1 }).toArray();
  const i = ds.findIndex((g) => g._id === slug);
  if (i < 0) throw notFound("Không thấy giải pháp này.");
  const j = i + huong;
  const a = ds[i];
  const c = ds[j];
  if (!a || !c) throw badRequest("Không đổi được thứ tự: đã ở đầu hoặc cuối danh sách.");
  await b.giaiPhap.bulkWrite([
    { updateOne: { filter: { _id: a._id }, update: { $set: { thuTu: j } } } },
    { updateOne: { filter: { _id: c._id }, update: { $set: { thuTu: i } } } },
  ]);
  await ghiNhatKy(ai, `đổi thứ tự giải pháp “${a.giaTri.ten}”`);
}
