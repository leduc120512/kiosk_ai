import { DU_LIEU_TRANG_CHU } from "../website-chung/du-lieu-goc/index.js";
import type { BaiViet, BaiVietLuu, ChinhSach, DanhSachWeb, DuLieuChung, DuLieuTrangChu, GiaiPhap, ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { homNayVn, khoaChu, videoDungDuoc } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";

/*
 * Đọc công khai cho web khách (apps/web, NEXT_PUBLIC_NGUON_DU_LIEU=api). Chỉ trả bản ĐÃ XUẤT BẢN (giaTri), không bao giờ
 * trả nháp (banNhap), và chỉ các trường có trong kiểu của web (packages/shared/types/noi-dung.ts), không lộ trường quản trị.
 */

/* ---------- Giải pháp, chính sách ---------- */

/** Video chưa đủ nguồn phát, ảnh chờ thì bỏ hẳn: web chỉ cần xét có `video` hay không. */
function sangGiaiPhap({ video, ...g }: GiaiPhap): GiaiPhap {
  return videoDungDuoc(video) ? { ...g, video } : g;
}

export async function dsGiaiPhap(): Promise<GiaiPhap[]> {
  return (await bang().giaiPhap.find({}, { projection: { giaTri: 1 } }).sort({ thuTu: 1 }).toArray()).map((x) => sangGiaiPhap(x.giaTri));
}

export async function motGiaiPhap(slug: string): Promise<GiaiPhap | null> {
  const bg = await bang().giaiPhap.findOne({ _id: slug }, { projection: { giaTri: 1 } });
  return bg ? sangGiaiPhap(bg.giaTri) : null;
}

export async function dsChinhSach(): Promise<ChinhSach[]> {
  return (await bang().chinhSach.find({}, { projection: { giaTri: 1 } }).sort({ thuTu: 1 }).toArray()).map((x) => x.giaTri);
}

export async function motChinhSach(slug: string): Promise<ChinhSach | null> {
  return (await bang().chinhSach.findOne({ _id: slug }, { projection: { giaTri: 1 } }))?.giaTri ?? null;
}

/* ---------- Bài viết ---------- */

function sangBaiViet(b: BaiVietLuu): BaiViet {
  const bai: BaiViet = {
    slug: b.slug,
    chuDe: b.chuDe,
    tieuDe: b.tieuDe,
    tomTat: b.tomTat,
    noiDung: b.noiDung,
    bieuTuong: b.bieuTuong as BaiViet["bieuTuong"],
    mauBia: b.mauBia as BaiViet["mauBia"],
    phutDoc: b.phutDoc,
    ngayDang: b.ngayDang,
    tacGia: b.tacGia,
  };
  if (b.anh) {
    bai.anh = b.anh;
    bai.moTaAnh = b.moTaAnh;
  }
  if (b.noiBat) bai.noiBat = true;
  if (b.khongIndex) bai.khongIndex = true;
  if (b.video) bai.video = b.video;
  return bai;
}

/** Chỉ bài đã đăng, chưa xoá, mới nhất trước. */
const LOC_BAI_DANG = { trangThai: "da-dang" as const, xoaLuc: { $exists: false } };

export async function dsBaiViet(): Promise<BaiViet[]> {
  const ds = await bang().baiViet.find(LOC_BAI_DANG).sort({ ngayDang: -1 }).toArray();
  return ds.map(sangBaiViet);
}

export async function motBaiViet(slug: string): Promise<BaiViet | null> {
  const b = await bang().baiViet.findOne({ ...LOC_BAI_DANG, slug });
  return b ? sangBaiViet(b) : null;
}

/** Mỗi IP chỉ tính một lượt xem cho một bài trong chừng này (đọc lại, tải lại trang không cộng thêm). */
const XEM_LAI_SAU_MS = 6 * 3600_000;

/**
 * Cộng một lượt xem bài (trình duyệt gọi khi mở bài). Cùng IP xem lại bài trong 6 giờ thì không cộng.
 * Đánh dấu ở web_luot_gui (tự xoá sau 24 giờ), không lưu IP vào bài. Trả true nếu đã cộng.
 */
export async function demLuotXem(slug: string, ip: string): Promise<boolean> {
  const b = bang();
  const khoa = `xem|${slug}|${ip}`;
  if (await b.luotGui.findOne({ khoa, luc: { $gt: new Date(Date.now() - XEM_LAI_SAU_MS) } }, { projection: { _id: 1 } })) return false;
  const kq = await b.baiViet.updateOne({ ...LOC_BAI_DANG, slug }, { $inc: { luotXem: 1 } });
  if (!kq.matchedCount) return false;
  await b.luotGui.insertOne({ khoa, luc: new Date() });
  return true;
}

/* ---------- Tuyển dụng ---------- */

/** Vị trí đang tuyển, còn hạn nộp; tuyển gấp lên đầu, còn lại theo thứ tự trong quản trị. */
export async function dsViTri(): Promise<ViTriTuyenDung[]> {
  const ds = await bang().viTri.find({ trangThai: "dang-tuyen", "giaTri.hanNop": { $gte: homNayVn() } }).sort({ thuTu: 1 }).toArray();
  return ds.map((v) => v.giaTri).sort((a, b) => Number(Boolean(b.tuyenGap)) - Number(Boolean(a.tuyenGap)));
}

/* ---------- Trang chủ ---------- */


/**
 * Ghép danh sách lặp đã xuất bản (web_danh_sach: chỉ các cột chữ) với dữ liệu gốc trong code (biểu tượng, ảnh, link...).
 * Dòng thứ i lấy phần không phải chữ của dòng gốc thứ i; dòng thêm mới ở quản trị lấy theo dòng gốc cuối.
 */
function ghepDanhSach<T extends { id: string }>(goc: T[], ds: DanhSachWeb | undefined): T[] {
  if (!ds || !goc.length) return goc;
  const cuoi = goc[goc.length - 1] as T;
  return ds.giaTri.map((dong, i) => {
    const nen = goc[i] ?? cuoi;
    const r: Record<string, unknown> = { ...nen, id: i < goc.length ? nen.id : `${nen.id}-${i + 1}` };
    const nenO = nen as Record<string, unknown>;
    for (const c of ds.cot) {
      const v = (dong[c.k] ?? "").trim();
      if (ds.cotNhieuDong.includes(c.k)) r[c.k] = v.split("\n").map((s) => s.trim()).filter(Boolean);
      else if (v || nenO[c.k] !== undefined) r[c.k] = v;
    }
    return r as T;
  });
}

const SLUG_NOI_BAT = DU_LIEU_TRANG_CHU.giaiPhapNoiBat.map((g) => g.slug);

export async function trangChu(): Promise<DuLieuTrangChu> {
  const [dsDs, giaiPhap] = await Promise.all([bang().danhSachWeb.find({ trang: "trang-chu" }).toArray(), dsGiaiPhap()]);
  const theo = (nguon: string) => dsDs.find((d) => d.nguon === nguon);
  const g = DU_LIEU_TRANG_CHU;
  return {
    nganhNghe: ghepDanhSach(g.nganhNghe, theo("nganhNghe")),
    tinhNang: ghepDanhSach(g.tinhNang, theo("tinhNang")),
    buocTrienKhai: ghepDanhSach(g.buocTrienKhai, theo("buocTrienKhai")),
    goiDichVu: ghepDanhSach(g.goiDichVu, theo("goiDichVu")),
    cauHoi: ghepDanhSach(g.cauHoi, theo("cauHoi")),
    giaiPhapNoiBat: SLUG_NOI_BAT.map((s) => giaiPhap.find((x) => x.slug === s)).filter((x): x is GiaiPhap => Boolean(x)),
  };
}

/* ---------- Chữ đã sửa, thông tin chung ---------- */

/**
 * Bảng "chữ gốc → chữ đang chạy", chỉ gồm ô đã sửa (giaTri khác goc), nên gửi xuống trình duyệt rất nhỏ.
 * Cùng một câu ở hai chỗ mà sửa khác nhau thì ô sửa sau cùng thắng (web tra theo câu gốc).
 */
export async function duLieuChung(): Promise<DuLieuChung> {
  const b = bang();
  const [o, site] = await Promise.all([
    b.chuWeb.find({ $expr: { $ne: ["$giaTri", "$goc"] } }, { projection: { goc: 1, giaTri: 1, suaLuc: 1 } }).sort({ suaLuc: 1 }).toArray(),
    b.cauHinh.findOne({ _id: "site" }, { projection: { giaTri: 1 } }),
  ]);
  const chu: Record<string, string> = {};
  for (const x of o) chu[khoaChu(x.goc)] = x.giaTri;
  return { chu, site: site?.giaTri ?? null };
}
