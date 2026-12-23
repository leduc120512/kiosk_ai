import { createHash } from "node:crypto";
import { ObjectId, type Filter } from "mongodb";
import { CAU_HINH_SITE } from "@kiosk-ai/shared/data";
import type { ChoSua, DongNhatKy, NhatKy } from "@kiosk-ai/shared/types";
import { chonUrlGoc, demChoChot, LOAI_NHAT_KY, type LoaiNhatKy } from "@kiosk-ai/shared/utils";
import { env } from "../../config/env.js";
import { notFound } from "../../lib/http.js";
import { thoatRegex } from "../website-chung/truy-van.js";
import { bang } from "../website-chung/bang.js";

/** Số đếm cho cột trái, đầu trang và Tổng quan. */
export interface SoDem {
  /** Đã nạp dữ liệu gốc chưa (có ít nhất một trang). */
  daNap: boolean;
  nhapNoiDung: number;
  giaiPhap: number;
  nhapGiaiPhap: number;
  chinhSachChoChot: number;
  nhapChinhSach: number;
  baiNhap: number;
  hoSoMoi: number;
  yeuCauMoi: number;
  soAnh: number;
}

export async function soDem(): Promise<SoDem> {
  const b = bang();
  const [trang, chu, ds, gp, gpNhap, csNhap, cs, baiNhap, hoSoMoi, yeuCauMoi, soAnh] = await Promise.all([
    b.trangWeb.countDocuments(),
    b.chuWeb.countDocuments({ banNhap: { $ne: null } }),
    b.danhSachWeb.countDocuments({ banNhap: { $ne: null } }),
    b.giaiPhap.countDocuments(),
    b.giaiPhap.countDocuments({ banNhap: { $ne: null } }),
    b.chinhSach.countDocuments({ banNhap: { $ne: null } }),
    b.chinhSach.find({}, { projection: { giaTri: 1, banNhap: 1 } }).toArray(),
    b.baiViet.countDocuments({ trangThai: "nhap" }),
    b.hoSo.countDocuments({ trangThai: "moi" }),
    b.yeuCau.countDocuments({ trangThai: "moi" }),
    b.anh.countDocuments({ xoaLuc: { $exists: false } }),
  ]);
  return {
    daNap: trang > 0,
    nhapNoiDung: chu + ds,
    giaiPhap: gp,
    nhapGiaiPhap: gpNhap,
    nhapChinhSach: csNhap,
    chinhSachChoChot: cs.filter((c) => demChoChot(c.banNhap ?? c.giaTri) > 0).length,
    baiNhap,
    hoSoMoi,
    yeuCauMoi,
    soAnh,
  };
}

/** Thẻ trạng thái website ở cột trái: tên miền, địa chỉ web, lần xuất bản gần nhất (theo nhật ký). */
export async function khung(): Promise<{ tenMien: string; urlWeb: string; xuatBanCuoi: Date | null }> {
  const b = bang();
  const [ch, cuoi] = await Promise.all([
    b.cauHinh.findOne({ _id: "site" }, { projection: { "giaTri.urlGoc": 1 } }),
    b.nhatKy.findOne({ viec: { $regex: "^xuất bản" } }, { sort: { luc: -1 }, projection: { luc: 1 } }),
  ]);
  const url = chonUrlGoc(env.WEB_URL, ch?.giaTri.urlGoc, env.NEXT_PUBLIC_SITE_URL, CAU_HINH_SITE.urlGoc);
  return { tenMien: url.replace(/^https?:\/\//, ""), urlWeb: url, xuatBanCuoi: cuoi?.luc ?? null };
}

/** Dòng nhật ký gọn: chỉ đếm số chỗ đã đổi, không gửi kèm chữ cũ chữ mới. */
const nhatKyGon = (skip: number, limit: number, dk: Filter<NhatKy> = {}) =>
  bang()
    .nhatKy.aggregate<DongNhatKy>([
      { $match: dk },
      { $sort: { luc: -1 } },
      { $skip: skip },
      { $limit: limit },
      { $project: { _id: 0, id: { $toString: "$_id" }, ai: 1, viec: 1, luc: 1, soChiTiet: { $size: { $ifNull: ["$chiTiet", []] } } } },
    ])
    .toArray();

/** Từng chỗ đã đổi trong một lần xuất bản. */
export async function chiTietNhatKy(id: string): Promise<ChoSua[]> {
  const l = await bang().nhatKy.findOne({ _id: new ObjectId(id) }, { projection: { chiTiet: 1 } });
  if (!l) throw notFound("Không còn dòng nhật ký này.");
  return l.chiTiet ?? [];
}

export interface LocNhatKy {
  /** Id ở danh sách của nguoiNhatKy. */
  nguoi: string;
  loai: LoaiNhatKy | "";
  /** Ngày YYYY-MM-DD theo giờ Việt Nam, tính cả hai đầu. */
  tu: string;
  den: string;
}

const dauNgayVn = (ngay: string) => new Date(`${ngay}T00:00:00+07:00`);

/** Phần "(lệnh ...)" sau tên khi việc chạy bằng lệnh trên máy chủ: lọc thì gộp mọi lệnh vào một tên "Hệ thống". */
const DUOI_LENH = "\\s*\\(lệnh[^)]*\\)$";

/** Một lựa chọn ở ô lọc "Người làm". `id` là id tài khoản; tên không khớp tài khoản nào (hệ thống, tên cũ) thì là mã sinh từ tên. */
export interface NguoiNhatKy {
  id: string;
  ten: string;
}

/** Dòng cũ chưa ghi id tài khoản: chỉ còn tên để tra. */
const KHONG_ID = { aiId: { $exists: false } };
const maTen = (ten: string) => `ten-${createHash("sha1").update(ten).digest("hex").slice(0, 12)}`;

/** Người có trong nhật ký, kèm điều kiện tìm các dòng của người đó. Tài khoản đã xoá vẫn lọc được. */
async function traNguoi(): Promise<(NguoiNhatKy & { dk: Filter<NhatKy> })[]> {
  const b = bang();
  const [dsId, tenCu, tk] = await Promise.all([
    b.nhatKy.distinct("aiId"),
    b.nhatKy.distinct("ai", KHONG_ID),
    b.nguoiDung.find({}, { projection: { hoTen: 1, taiKhoan: 1 } }).toArray(),
  ]);
  const coId = new Set(dsId);
  const coTen = new Set(tenCu);
  const nguoi = tk
    .filter((x) => coId.has(x._id) || coTen.has(x.hoTen))
    .map((x) => ({
      id: x._id,
      // Hai người trùng họ tên thì ghi thêm tên đăng nhập.
      ten: tk.some((y) => y._id !== x._id && y.hoTen === x.hoTen) ? `${x.hoTen} (${x.taiKhoan})` : x.hoTen,
      dk: { $or: [{ aiId: x._id }, { ...KHONG_ID, ai: x.hoTen }] },
    }));
  const tenTk = new Set(tk.map((x) => x.hoTen));
  const khac = [...new Set(tenCu.filter((x) => !tenTk.has(x)).map((x) => x.replace(new RegExp(DUOI_LENH), "")))].map((ten) => ({
    id: maTen(ten),
    ten,
    dk: { ...KHONG_ID, ai: { $regex: `^${thoatRegex(ten)}(${DUOI_LENH})?$` } },
  }));
  return [...nguoi, ...khac].sort((a, c) => a.ten.localeCompare(c.ten, "vi"));
}

/** Những người có trong nhật ký, cho ô lọc. */
export async function nguoiNhatKy(): Promise<NguoiNhatKy[]> {
  return (await traNguoi()).map(({ id, ten }) => ({ id, ten }));
}

/** Nhật ký, mới nhất trước, có lọc và phân trang. */
export async function dsNhatKy(loc: LocNhatKy, trang: { limit: number; offset: number }): Promise<{ ds: DongNhatKy[]; tong: number }> {
  const b = bang();
  // Id lạ thì không khớp dòng nào.
  const dk: Filter<NhatKy> = loc.nguoi ? { ...((await traNguoi()).find((x) => x.id === loc.nguoi)?.dk ?? { aiId: loc.nguoi }) } : {};
  if (loc.loai) dk.viec = { $regex: LOAI_NHAT_KY[loc.loai].mau };
  if (loc.tu || loc.den) dk.luc = { ...(loc.tu ? { $gte: dauNgayVn(loc.tu) } : {}), ...(loc.den ? { $lt: new Date(dauNgayVn(loc.den).getTime() + 86_400_000) } : {}) };
  const [ds, tong] = await Promise.all([
    nhatKyGon(trang.offset, trang.limit, dk),
    Object.keys(dk).length ? b.nhatKy.countDocuments(dk) : b.nhatKy.estimatedDocumentCount(),
  ]);
  return { ds, tong };
}

/** Một chỗ đang có nháp chưa xuất bản (gom theo section, giải pháp, chính sách). */
export interface DongNhap {
  ten: string;
  /** Nằm ở mục nào của quản trị, vd "Trang › Trang chủ". */
  noi: string;
  href: string;
  ai?: string;
  luc?: Date;
}

/** Mọi chỗ đang có nháp, mới sửa trước. */
async function dsNhap(): Promise<DongNhap[]> {
  const b = bang();
  const [chu, ds, gp, cs, trang] = await Promise.all([
    b.chuWeb
      .aggregate<{ _id: { trang: string; section: string }; n: number; ai?: string; luc?: Date }>([
        { $match: { banNhap: { $ne: null } } },
        { $sort: { suaLuc: -1 } },
        { $group: { _id: { trang: "$trang", section: "$section" }, n: { $sum: 1 }, ai: { $first: "$suaBoi" }, luc: { $first: "$suaLuc" } } },
      ])
      .toArray(),
    b.danhSachWeb.find({ banNhap: { $ne: null } }, { projection: { trang: 1, section: 1, suaBoi: 1, suaLuc: 1 } }).toArray(),
    b.giaiPhap.find({ banNhap: { $ne: null } }, { projection: { "giaTri.ten": 1, suaBoi: 1, suaLuc: 1 } }).toArray(),
    b.chinhSach.find({ banNhap: { $ne: null } }, { projection: { "giaTri.ten": 1, suaBoi: 1, suaLuc: 1 } }).toArray(),
    b.trangWeb.find({}, { projection: { ten: 1, "section.id": 1, "section.ten": 1 } }).toArray(),
  ]);
  const tenSec = (t: string, s: string) => {
    const tr = trang.find((x) => x._id === t);
    return { trang: tr?.ten ?? t, section: tr?.section.find((x) => x.id === s)?.ten ?? s };
  };
  const ra: DongNhap[] = [];
  for (const c of chu) {
    const n = tenSec(c._id.trang, c._id.section);
    ra.push({ ten: `${n.section} (${c.n} ô chữ)`, noi: `Trang › ${n.trang}`, href: `/noi-dung/${c._id.trang}#sec-${c._id.section}`, ai: c.ai, luc: c.luc });
  }
  for (const d of ds) {
    const n = tenSec(d.trang, d.section);
    ra.push({ ten: `${n.section} (danh sách)`, noi: `Trang › ${n.trang}`, href: `/noi-dung/${d.trang}#sec-${d.section}`, ai: d.suaBoi, luc: d.suaLuc });
  }
  for (const g of gp) ra.push({ ten: g.giaTri.ten, noi: "Giải pháp", href: `/giai-phap/${g._id}`, ai: g.suaBoi, luc: g.suaLuc });
  for (const c of cs) ra.push({ ten: c.giaTri.ten, noi: "Chính sách", href: `/chinh-sach/${c._id}`, ai: c.suaBoi, luc: c.suaLuc });
  return ra.sort((a, c) => (c.luc?.getTime() ?? 0) - (a.luc?.getTime() ?? 0));
}

type Dem = Record<string, number>;
const gom = (ds: { _id: string | null; n: number }[]): Dem => Object.fromEntries(ds.map((x) => [x._id ?? "", x.n]));
const VN = "Asia/Ho_Chi_Minh";

/** Số liệu biểu đồ: yêu cầu khách theo ngày (giờ Việt Nam), theo trạng thái, theo nguồn; hồ sơ theo vị trí, theo trạng thái. */
async function bieuDo(soNgay: number) {
  const b = bang();
  // Đầu ngày (giờ Việt Nam, UTC+7) của ngày đầu khoảng.
  const homNay = new Date().toLocaleDateString("en-CA", { timeZone: VN });
  const tuNgay = new Date(Date.parse(`${homNay}T00:00:00+07:00`) - (soNgay - 1) * 86_400_000);
  const [theoNgay, theoTT, theoNguon, hoSoViTri, hoSoTT, viTri] = await Promise.all([
    b.yeuCau
      .aggregate<{ _id: string; n: number }>([
        { $match: { luc: { $gte: tuNgay }, trangThai: { $ne: "rac" } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$luc", timezone: VN } }, n: { $sum: 1 } } },
      ])
      .toArray(),
    b.yeuCau.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$trangThai", n: { $sum: 1 } } }]).toArray(),
    b.yeuCau.aggregate<{ _id: string; n: number }>([{ $match: { trangThai: { $ne: "rac" } } }, { $group: { _id: "$nguon", n: { $sum: 1 } } }]).toArray(),
    b.hoSo.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$viTri", n: { $sum: 1 } } }]).toArray(),
    b.hoSo.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$trangThai", n: { $sum: 1 } } }]).toArray(),
    b.viTri.find({}, { projection: { "giaTri.ten": 1 } }).toArray(),
  ]);
  // Đủ từng ngày, ngày không có yêu cầu là 0.
  const mNgay = gom(theoNgay);
  const ngay = Array.from({ length: soNgay }, (_, i) => {
    const khoa = new Date(tuNgay.getTime() + i * 86_400_000).toLocaleDateString("en-CA", { timeZone: VN });
    const [, thang, ngayTrongThang] = khoa.split("-");
    return { khoa, nhan: `${Number(ngayTrongThang)}/${Number(thang)}`, n: mNgay[khoa] ?? 0 };
  });
  const tenViTri = new Map(viTri.map((v) => [v._id, v.giaTri.ten] as const));
  return {
    ngay,
    theoTrangThai: gom(theoTT),
    theoNguon: gom(theoNguon),
    hoSoTheoViTri: hoSoViTri.map((x) => ({ ten: tenViTri.get(x._id) ?? (x._id ? x._id : "Hồ sơ chung"), n: x.n })).sort((x, y) => y.n - x.n),
    hoSoTheoTrangThai: gom(hoSoTT),
  };
}

/** Mọi số liệu của trang Tổng quan trong một lần gọi. Danh sách ngắn (tối đa 6 dòng mỗi khối). */
export async function tongQuan(soNgay: number) {
  const b = bang();
  const [so, nhap, dangHien, conLai, baiNhap, yeuCauMoi, bd, log] = await Promise.all([
    soDem(),
    dsNhap(),
    b.baiViet.countDocuments({ trangThai: "da-dang" }),
    b.baiViet.countDocuments({ trangThai: { $ne: "da-xoa" } }),
    b.baiViet.find({ trangThai: "nhap" }, { projection: { tieuDe: 1, chuDe: 1, tacGia: 1, anh: 1 } }).sort({ suaLuc: -1 }).limit(6).toArray(),
    b.yeuCau.find({ trangThai: "moi" }, { projection: { hoTen: 1, nhuCau: 1, luc: 1, nguon: 1 } }).sort({ luc: -1 }).limit(6).toArray(),
    bieuDo(soNgay),
    nhatKyGon(0, 6),
  ]);
  return {
    soDem: so,
    /** Tổng số chỗ đang có nháp; `nhap` chỉ gồm 6 chỗ mới sửa nhất. */
    soNhap: nhap.length,
    nhap: nhap.slice(0, 6),
    dangHien,
    conLai,
    baiNhap,
    yeuCauMoi,
    bieuDo: bd,
    nhatKy: log,
  };
}
