import type { DongLichSu, HoSoLuu, TrangThaiHoSo, TrangThaiViTri, ViTriLuu, ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { boDau, chuanDiem, daQuaGio, LOI_DIEM, taoSlug } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";
import { cheEmail, cheSo } from "../website-chung/du-lieu-ca-nhan.js";
import { badRequest, conflict, notFound } from "../../lib/http.js";
import { conNguyen, kiemNen, suaNoiKhac } from "../website-chung/sua-noi-khac.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";
import { mauTim } from "../website-chung/truy-van.js";
import { nguoiNhanViec } from "../website-phong-ban/website-phong-ban.service.js";
import { docCv, KIEU_CV } from "../website-chung/kho-cv.js";

/*
 * Tuyển dụng: vị trí (tin trên web), hồ sơ ứng tuyển, lịch phỏng vấn.
 * Hồ sơ là dữ liệu cá nhân: danh sách, chi tiết chỉ có số, email đã che; bản đầy đủ lấy qua laySoHoSo, layEmailHoSo (ghi lịch sử, nhật ký).
 */

export const TEN_TT_VI_TRI: Record<TrangThaiViTri, string> = { "dang-tuyen": "Đang tuyển", "tam-dung": "Tạm dừng", "da-dong": "Đã đóng" };
export const TT_VI_TRI = Object.keys(TEN_TT_VI_TRI) as [TrangThaiViTri, ...TrangThaiViTri[]];

export const TEN_TT_HO_SO: Record<TrangThaiHoSo, string> = { moi: "Mới", "da-xem": "Đã xem", "phong-van": "Hẹn phỏng vấn", dat: "Đạt", "khong-dat": "Không đạt" };
export const TT_HO_SO = Object.keys(TEN_TT_HO_SO) as [TrangThaiHoSo, ...TrangThaiHoSo[]];

type Trang = { limit: number; offset: number };
export type DemHoSo = { tong: number; moi: number; dat: number };

/* ---------- Vị trí ---------- */

/** Vị trí theo thứ tự, kèm số hồ sơ (tổng, mới, đạt) của từng vị trí. */
export async function dsViTri(trang: Trang): Promise<{ ds: (ViTriLuu & { hoSo: DemHoSo })[]; tong: number }> {
  const b = bang();
  const [vt, tong] = await Promise.all([b.viTri.find({}).sort({ thuTu: 1 }).skip(trang.offset).limit(trang.limit).toArray(), b.viTri.countDocuments()]);
  const hs = await b.hoSo
    .aggregate<{ _id: string } & DemHoSo>([
      { $match: { viTri: { $in: vt.map((v) => v._id) } } },
      {
        $group: {
          _id: "$viTri",
          tong: { $sum: 1 },
          moi: { $sum: { $cond: [{ $eq: ["$trangThai", "moi"] }, 1, 0] } },
          dat: { $sum: { $cond: [{ $eq: ["$trangThai", "dat"] }, 1, 0] } },
        },
      },
    ])
    .toArray();
  const theo = new Map(hs.map((x) => [x._id, { tong: x.tong, moi: x.moi, dat: x.dat }]));
  return { ds: vt.map((v) => ({ ...v, hoSo: theo.get(v._id) ?? { tong: 0, moi: 0, dat: 0 } })), tong };
}

/** Trạng thái hồ sơ chưa có kết quả (chưa Đạt, chưa Không đạt). */
const CHUA_XONG: TrangThaiHoSo[] = ["moi", "da-xem", "phong-van"];

/** Một vị trí, kèm số hồ sơ chưa có kết quả (để nhắc trước khi đóng). */
export async function motViTri(id: string): Promise<ViTriLuu & { chuaXong: number }> {
  const b = bang();
  const [v, chuaXong] = await Promise.all([b.viTri.findOne({ _id: id }), b.hoSo.countDocuments({ viTri: id, trangThai: { $in: CHUA_XONG } })]);
  if (!v) throw notFound("Không còn vị trí này.");
  return { ...v, chuaXong };
}

export interface ViTriGui {
  giaTri: ViTriTuyenDung;
  trangThai: TrangThaiViTri;
  soLuong: number;
  lyDo: string;
  nen?: string | undefined;
}

const sach = (ds: string[]) => ds.map((x) => x.trim()).filter(Boolean);

/** Thêm (idCu null) hoặc sửa một vị trí (đã qua luuViTriSchema ở route). Web đọc thẳng bảng này nên lưu xong là web cập nhật. */
export async function luuViTri(idCu: string | null, g: ViTriGui, ai: string): Promise<{ id: string; thongBao: string }> {
  const v = g.giaTri;
  const ten = v.ten.trim();
  const id = idCu ?? taoSlug(ten, 80);
  if (!id) throw badRequest("Tên vị trí không tạo được đường dẫn.");
  const lyDo = g.lyDo.trim();
  const giaTri: ViTriTuyenDung = {
    ...v,
    id,
    ten,
    phongBan: v.phongBan.trim(),
    diaDiem: v.diaDiem.trim(),
    kinhNghiem: v.kinhNghiem.trim(),
    viecLam: sach(v.viecLam),
    yeuCau: sach(v.yeuCau),
    diemCong: sach(v.diemCong),
  };

  const b = bang();
  const luc = new Date();
  if (idCu) {
    const cu = await b.viTri.findOne({ _id: idCu }, { projection: { trangThai: 1, suaLuc: 1, suaBoi: 1 } });
    if (!cu) throw notFound("Không còn vị trí này.");
    kiemNen("Vị trí này", cu, g.nen);
    const set = { giaTri, trangThai: g.trangThai, soLuong: g.soLuong, suaBoi: ai, suaLuc: luc };
    const kq = await b.viTri.updateOne({ _id: idCu, ...conNguyen(cu) }, g.trangThai === "dang-tuyen" ? { $set: set, $unset: { lyDo: "" } } : { $set: { ...set, lyDo: lyDo.slice(0, 300) } });
    if (!kq.matchedCount) throw suaNoiKhac("Vị trí này", undefined);
    const doiTT = cu.trangThai !== g.trangThai ? ` (${TEN_TT_VI_TRI[cu.trangThai]} → ${TEN_TT_VI_TRI[g.trangThai]})` : "";
    await ghiNhatKy(ai, `sửa vị trí tuyển dụng “${ten}”${doiTT}`);
  } else {
    if (await b.viTri.countDocuments({ _id: id })) throw conflict(`Đã có vị trí đường dẫn /${id}.`);
    const thuTu = await b.viTri.countDocuments();
    try {
      await b.viTri.insertOne({ _id: id, giaTri, trangThai: g.trangThai, soLuong: g.soLuong, ...(g.trangThai !== "dang-tuyen" ? { lyDo: lyDo.slice(0, 300) } : {}), thuTu, suaBoi: ai, suaLuc: luc });
    } catch (e) {
      if ((e as { code?: number }).code === 11000) throw conflict(`Đã có vị trí đường dẫn /${id}.`);
      throw e;
    }
    await ghiNhatKy(ai, `thêm vị trí tuyển dụng “${ten}”`);
  }
  return { id, thongBao: "Đã lưu vị trí. Web cập nhật ngay." };
}

/* ---------- Hồ sơ ứng tuyển ---------- */

/** `soTrung`: số hồ sơ khác cùng vị trí có chung số điện thoại hoặc email (ứng viên nộp lại). */
export type DongHoSo = Omit<HoSoLuu, "lichSu" | "gioiThieu" | "timKiem"> & { soTrung: number };

type LienHe = Pick<HoSoLuu, "_id" | "viTri" | "soDienThoai" | "email">;
const cungNguoi = (a: LienHe, c: LienHe) => a._id !== c._id && (a.soDienThoai === c.soDienThoai || a.email === c.email);

export async function dsHoSo(loc: { viTri: string; tt: TrangThaiHoSo | undefined; q: string }, trang: Trang): Promise<{ ds: DongHoSo[]; tong: number }> {
  const b = bang();
  const dk: Record<string, unknown> = {};
  if (loc.viTri) dk.viTri = loc.viTri;
  if (loc.tt) dk.trangThai = loc.tt;
  const t = boDau(loc.q);
  if (t) dk.timKiem = { $regex: mauTim(t) };
  const [ds, tong] = await Promise.all([
    b.hoSo
      .find(dk, { projection: { lichSu: 0, gioiThieu: 0, timKiem: 0 } })
      .sort({ luc: -1 })
      .skip(trang.offset)
      .limit(trang.limit)
      .toArray(),
    b.hoSo.countDocuments(dk),
  ]);
  const nghi = await b.hoSo
    .find({ $or: [{ soDienThoai: { $in: ds.map((h) => h.soDienThoai) } }, { email: { $in: ds.map((h) => h.email) } }] }, { projection: { viTri: 1, soDienThoai: 1, email: 1 } })
    .toArray();
  return { ds: ds.map((h) => ({ ...h, soTrung: nghi.filter((x) => x.viTri === h.viTri && cungNguoi(h, x)).length, soDienThoai: cheSo(h.soDienThoai), email: cheEmail(h.email) })), tong };
}

/** Số cho các thẻ đầu trang Tuyển dụng (mọi hồ sơ, cả hồ sơ chung không theo vị trí). */
export async function demHoSo(): Promise<{ tong: number; moi: number; phongVan: number }> {
  const b = bang();
  const [tong, moi, phongVan] = await Promise.all([b.hoSo.countDocuments(), b.hoSo.countDocuments({ trangThai: "moi" }), b.hoSo.countDocuments({ trangThai: "phong-van" })]);
  return { tong, moi, phongVan };
}

/** Hồ sơ khác của cùng ứng viên (chung số điện thoại hoặc email), mới trước. */
export type HoSoCungNguoi = Pick<HoSoLuu, "_id" | "viTri" | "luc" | "trangThai">;

export async function motHoSo(ma: string): Promise<Omit<HoSoLuu, "timKiem"> & { cungNguoi: HoSoCungNguoi[] }> {
  const b = bang();
  const h = await b.hoSo.findOne({ _id: ma }, { projection: { timKiem: 0 } });
  if (!h) throw notFound("Không còn hồ sơ này.");
  const cung = await b.hoSo
    .find({ _id: { $ne: ma }, $or: [{ soDienThoai: h.soDienThoai }, { email: h.email }] }, { projection: { viTri: 1, luc: 1, trangThai: 1 } })
    .sort({ luc: -1 })
    .limit(10)
    .toArray();
  return { ...h, soDienThoai: cheSo(h.soDienThoai), email: cheEmail(h.email), cungNguoi: cung };
}

/** Mở hồ sơ “Mới” thì chuyển “Đã xem”. Trả true nếu có chuyển. */
export async function danhDauDaXem(ma: string, ai: string): Promise<boolean> {
  const b = bang();
  const r = await b.hoSo.updateOne({ _id: ma, trangThai: "moi" }, { $set: { trangThai: "da-xem" }, $push: { lichSu: { luc: new Date(), ai, viec: "xem hồ sơ, tự chuyển “Mới” → “Đã xem”" } } });
  if (!r.matchedCount && !(await b.hoSo.countDocuments({ _id: ma }))) throw notFound("Không còn hồ sơ này.");
  return r.modifiedCount > 0;
}

/** Tệp CV của hồ sơ (kho riêng). Mỗi lần tải ghi lịch sử hồ sơ và nhật ký. */
export async function layCvHoSo(ma: string, ai: string): Promise<{ du: Buffer; ten: string; kieu: string }> {
  const b = bang();
  const h = await b.hoSo.findOne({ _id: ma }, { projection: { cv: 1 } });
  if (!h) throw notFound("Không còn hồ sơ này.");
  if (!h.cv?.duoi) throw notFound("Hồ sơ này không có tệp CV.");
  const du = await docCv(ma, h.cv.duoi);
  if (!du) throw notFound("Không thấy tệp CV trong kho.");
  await b.hoSo.updateOne({ _id: ma }, { $push: { lichSu: { luc: new Date(), ai, viec: "tải tệp CV" } } });
  await ghiNhatKy(ai, `tải CV của hồ sơ ${ma}`);
  return { du, ten: h.cv.ten, kieu: KIEU_CV[h.cv.duoi] };
}

/** Số điện thoại đầy đủ của ứng viên. Mỗi lần lấy ghi lịch sử hồ sơ và nhật ký. */
export async function laySoHoSo(ma: string, ai: string): Promise<string> {
  const h = await bang().hoSo.findOneAndUpdate({ _id: ma }, { $push: { lichSu: { luc: new Date(), ai, viec: "xem số điện thoại đầy đủ" } } }, { projection: { soDienThoai: 1 } });
  if (!h) throw notFound("Không còn hồ sơ này.");
  await ghiNhatKy(ai, `xem số điện thoại của hồ sơ ${ma}`);
  return h.soDienThoai;
}

/** Email đầy đủ của ứng viên. Mỗi lần lấy ghi lịch sử hồ sơ và nhật ký. */
export async function layEmailHoSo(ma: string, ai: string): Promise<string> {
  const h = await bang().hoSo.findOneAndUpdate({ _id: ma }, { $push: { lichSu: { luc: new Date(), ai, viec: "xem email đầy đủ" } } }, { projection: { email: 1 } });
  if (!h) throw notFound("Không còn hồ sơ này.");
  await ghiNhatKy(ai, `xem email của hồ sơ ${ma}`);
  return h.email;
}

export interface XuLyHoSo {
  trangThai: TrangThaiHoSo;
  /** Ngày dạng YYYY-MM-DD, giờ HH:MM. */
  phongVan: { ngay: string; gio: string; nguoi: string[]; diaDiem: string } | null;
  ketQua: { diem: string; nhanXet: string; lyDo: string };
  nen?: string | undefined;
}

const ngayDep = (iso: string) => iso.split("-").reverse().join("/");

export async function luuHoSo(ma: string, moi: XuLyHoSo, ai: string): Promise<string> {
  const b = bang();
  const hs = await b.hoSo.findOne({ _id: ma }, { projection: { hoTen: 1, trangThai: 1, phongVan: 1, ketQua: 1, suaLuc: 1, suaBoi: 1 } });
  if (!hs) throw notFound("Không còn hồ sơ này.");
  kiemNen("Hồ sơ này", hs, moi.nen);
  if (moi.trangThai === "moi" && hs.trangThai !== "moi") throw badRequest("Hồ sơ đã mở xem thì không đưa về “Mới” được.");
  const pvGui = moi.phongVan;
  if (moi.trangThai === "phong-van" && (!pvGui?.ngay || !pvGui.gio || !pvGui.nguoi.length)) throw badRequest("Hẹn phỏng vấn cần ngày, giờ, người phỏng vấn.");
  if (moi.trangThai === "khong-dat" && !moi.ketQua.lyDo.trim()) throw badRequest("Chọn hoặc ghi lý do không đạt.");

  let pv: HoSoLuu["phongVan"];
  if (pvGui?.ngay) {
    if (!pvGui.gio) throw badRequest("Cần giờ phỏng vấn.");
    // Đặt hay dời lịch thì phải là giờ sắp tới. Lịch cũ giữ nguyên, hoặc ghi bù cho hồ sơ đã có kết quả, thì được.
    const lichMoi = hs.trangThai !== "phong-van" || pvGui.ngay !== hs.phongVan?.ngay || pvGui.gio !== hs.phongVan?.gio;
    if (moi.trangThai === "phong-van" && lichMoi && daQuaGio(pvGui.ngay, pvGui.gio)) throw badRequest("Giờ phỏng vấn đã qua, chọn thời điểm sắp tới.");
    const nguoi = [...new Set(pvGui.nguoi.map((n) => n.trim()).filter(Boolean))];
    // Người phỏng vấn phải là thành viên phòng ban; người đã hẹn từ trước thì giữ được (dù đã rời phòng).
    const coSan = new Set([...(await nguoiNhanViec()), ...(hs.phongVan?.nguoi ?? [])]);
    const la = nguoi.filter((n) => !coSan.has(n));
    if (la.length) throw badRequest(`Không có trong danh sách thành viên phòng ban: ${la.join(", ")}.`);
    pv = { ngay: pvGui.ngay, gio: pvGui.gio, nguoi, diaDiem: pvGui.diaDiem.trim().slice(0, 300) };
  }

  // Điểm cũ ghi sai kiểu (nhập trước khi có luật này) thì giữ được, chỉ kiểm khi sửa.
  const diemCu = hs.ketQua?.diem ?? "";
  const diem = moi.ketQua.diem.trim() === diemCu ? diemCu : chuanDiem(moi.ketQua.diem);
  if (diem === null) throw badRequest(LOI_DIEM);

  const luc = new Date();
  const lichSu: DongLichSu[] = [];
  if (moi.trangThai !== hs.trangThai) lichSu.push({ luc, ai, viec: `chuyển “${TEN_TT_HO_SO[hs.trangThai]}” → “${TEN_TT_HO_SO[moi.trangThai]}”` });
  if (pv && JSON.stringify(pv) !== JSON.stringify(hs.phongVan)) lichSu.push({ luc, ai, viec: `hẹn phỏng vấn: ${pv.gio} · ${ngayDep(pv.ngay)} · ${pv.nguoi.join(", ")}` });
  const kq = { diem, nhanXet: moi.ketQua.nhanXet.trim().slice(0, 1000), lyDo: moi.ketQua.lyDo.trim().slice(0, 300) };
  if (JSON.stringify(kq) !== JSON.stringify({ diem: hs.ketQua?.diem ?? "", nhanXet: hs.ketQua?.nhanXet ?? "", lyDo: hs.ketQua?.lyDo ?? "" })) lichSu.push({ luc, ai, viec: "cập nhật kết quả" });
  if (!lichSu.length) return "Không có thay đổi.";
  const ghi = await b.hoSo.updateOne({ _id: ma, ...conNguyen(hs) }, { $set: { suaBoi: ai, suaLuc: luc, trangThai: moi.trangThai, ...(pv ? { phongVan: pv } : {}), ketQua: kq }, $push: { lichSu: { $each: lichSu } } });
  if (!ghi.matchedCount) throw suaNoiKhac("Hồ sơ này", undefined);
  await ghiNhatKy(ai, `sửa hồ sơ ${ma} (${hs.hoTen})`);
  return "Đã lưu hồ sơ.";
}

export type DongLich = Pick<HoSoLuu, "_id" | "hoTen" | "viTri" | "phongVan">;

/** Hồ sơ đang hẹn phỏng vấn, sớm trước. */
export async function lichPhongVan(trang: Trang): Promise<{ ds: DongLich[]; tong: number }> {
  const b = bang();
  const dk = { trangThai: "phong-van" as const, phongVan: { $exists: true } };
  const [ds, tong] = await Promise.all([
    b.hoSo
      .find(dk, { projection: { hoTen: 1, viTri: 1, phongVan: 1 } })
      .sort({ "phongVan.ngay": 1, "phongVan.gio": 1 })
      .skip(trang.offset)
      .limit(trang.limit)
      .toArray(),
    b.hoSo.countDocuments(dk),
  ]);
  return { ds: ds.map((h) => ({ _id: h._id, hoTen: h.hoTen, viTri: h.viTri, phongVan: h.phongVan })), tong };
}
