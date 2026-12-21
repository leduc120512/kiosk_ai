import type { AnyBulkWriteOperation, Collection, Filter, OptionalUnlessRequiredId, WithoutId } from "mongodb";
import { CAU_HINH_SITE, CHU_TRO_LY } from "@kiosk-ai/shared/data";
import { DS_BAI_VIET, DS_CHINH_SACH, DS_GIAI_PHAP, DS_VI_TRI_TUYEN_DUNG, DU_LIEU_TRANG_CHU } from "../website-chung/du-lieu-goc/index.js";
import type { BanGhiNoiDung, ChuWeb, CotDanhSach, DanhSachWeb, DongDanhSach, MucMenu, SectionWeb, TrangWeb } from "@kiosk-ai/shared/types";
import { boDau, khoaChu } from "@kiosk-ai/shared/utils";
import keChu from "../../../data/noi-dung-web.json" with { type: "json" };
import { bang } from "../website-chung/bang.js";
import { ANH_GIAO_DIEN } from "../website-chung/kho-anh.js";
import { conflict } from "../../lib/http.js";

/**
 * Nạp dữ liệu gốc từ code vào MongoDB (lần đầu, hoặc làm lại từ đầu).
 * - Chữ viết thẳng trong code: data/noi-dung-web.json (sinh bằng `pnpm --filter @kiosk-ai/api ke-web`).
 * - Danh sách lặp của trang chủ, câu trả lời trợ lý, giải pháp, chính sách: lấy thẳng từ packages/shared.
 * Nạp lại chỉ làm lại trang, ô chữ, danh sách lặp, giải pháp, chính sách. Bài viết, vị trí tuyển dụng, thông tin chung
 * chỉ nạp khi bảng trống; dữ liệu khách, alt ảnh đã sửa, phòng ban giữ nguyên.
 */

interface OKe {
  nhan: string;
  chu: string;
  dong: number;
  tep: string;
}
interface SectionKe {
  id: string;
  ten: string;
  mo: string;
  tep: string[];
  truong: OKe[];
  muc?: string;
  ds?: { nguon: string; cot: CotDanhSach[] };
}
interface TrangKe {
  id: string;
  ten: string;
  url: string;
  section: SectionKe[];
}

const KE = keChu as { trang: TrangKe[] };
const TEP_TRO_LY = "packages/shared/src/data/tro-ly.ts";

/** Chữ của trợ lý: duyệt đối tượng, mỗi chuỗi một ô, nhãn là đường dẫn khoá. */
function phangTroLy(o: unknown, duong: string, ra: OKe[]): void {
  if (typeof o === "string") ra.push({ nhan: duong, chu: o, dong: 0, tep: TEP_TRO_LY });
  else if (Array.isArray(o)) o.forEach((x, i) => phangTroLy(x, `${duong}[${i + 1}]`, ra));
  else if (o && typeof o === "object") for (const [k, x] of Object.entries(o)) phangTroLy(x, duong ? `${duong}.${k}` : k, ra);
}

function dongDanhSach(nguon: string, cot: CotDanhSach[]): { dong: DongDanhSach[]; nhieuDong: string[] } {
  const goc = (DU_LIEU_TRANG_CHU as unknown as Record<string, Record<string, unknown>[]>)[nguon] ?? [];
  const nhieuDong = new Set<string>();
  const dong = goc.map((x) => {
    const r: DongDanhSach = {};
    for (const c of cot) {
      const v = x[c.k];
      if (Array.isArray(v)) {
        nhieuDong.add(c.k);
        r[c.k] = v.join("\n");
      } else r[c.k] = v === undefined || v === null ? "" : String(v);
    }
    return r;
  });
  return { dong, nhieuDong: [...nhieuDong] };
}

/** Mô tả ảnh (alt) đang có trong dữ liệu web, để thư viện ảnh có sẵn alt. */
function altCoSan(): Map<string, string> {
  const m = new Map<string, string>();
  const dat = (duong: string | undefined, alt: string | undefined) => {
    if (duong && alt && !m.has(duong)) m.set(duong, alt);
  };
  for (const g of DS_GIAI_PHAP) dat(g.anhNen, g.moTaAnhNen);
  for (const b of DS_BAI_VIET) dat(b.anh, b.moTaAnh);
  for (const c of DS_CHINH_SACH) dat(c.anh, c.moTaAnh);
  for (const b of DU_LIEU_TRANG_CHU.buocTrienKhai) dat(b.anh, b.moTaAnh);
  return m;
}

/**
 * Ghi đè đúng tập bản ghi sinh từ code: thay từng bản ghi theo _id (giữ _id, không xoá rồi thêm),
 * rồi bỏ bản ghi không còn trong code (ô chữ, section đã bị xoá khỏi code web).
 */
async function ghiDe<T extends { _id: string }>(c: Collection<T>, ds: T[]): Promise<void> {
  const theoId = (id: string | { $nin: string[] }) => ({ _id: id }) as Filter<T>;
  const thao: AnyBulkWriteOperation<T>[] = ds.map((d) => ({ replaceOne: { filter: theoId(d._id), replacement: d as WithoutId<T>, upsert: true } }));
  if (thao.length) await c.bulkWrite(thao);
  await c.deleteMany(theoId({ $nin: ds.map((d) => d._id) }));
}

export interface KetQuaNap {
  trang: number;
  chu: number;
  giaiPhap: number;
  chinhSach: number;
  baiViet: number;
  viTri: number;
  anh: number;
}

/**
 * Kê lại trang, ô chữ, danh sách lặp từ code (data/noi-dung-web.json, packages/shared) và ghi vào MongoDB,
 * GIỮ chữ đã sửa ở quản trị: ô mới khớp ô cũ theo trang + chữ gốc (khoá chuẩn hoá, như web tra chữ), không thấy trong trang
 * thì theo chữ gốc ở trang khác (section đổi chỗ). Danh sách lặp giữ bản đã sửa nếu cùng khoá và cùng cột.
 * Ô có chữ gốc không còn trong code thì bỏ (web không còn hiện chữ đó). Trả số trang, số ô, số ô giữ chữ đã sửa.
 */
export async function ghiChuTuCode(): Promise<{ trang: number; chu: number; giuSua: number }> {
  const b = bang();
  const trangKe = KE.trang.map((t) => ({ ...t, section: t.section.map((s) => ({ ...s, truong: [...s.truong] })) }));
  const chung = trangKe.find((t) => t.id === "chung");
  if (chung) {
    const tl: OKe[] = [];
    phangTroLy(CHU_TRO_LY, "", tl);
    chung.section.push({ id: "tro-ly-tra-loi", ten: "Câu trả lời của trợ lý AI", mo: "Lời chào, mẫu câu trả lời, từ khoá nhận biết câu hỏi", tep: [TEP_TRO_LY], truong: tl });
  }

  const dsTrang: TrangWeb[] = [];
  const dsChu: ChuWeb[] = [];
  const dsDanhSach: DanhSachWeb[] = [];
  trangKe.forEach((t, thuTu) => {
    const section: SectionWeb[] = t.section.map((s) => {
      const sec: SectionWeb = { id: s.id, ten: s.ten, mo: s.mo, tep: s.tep };
      if (s.muc) sec.muc = s.muc;
      if (s.ds) {
        const khoa = `${t.id}|${s.id}`;
        const { dong, nhieuDong } = dongDanhSach(s.ds.nguon, s.ds.cot);
        dsDanhSach.push({ _id: khoa, trang: t.id, section: s.id, nguon: s.ds.nguon, cot: s.ds.cot, cotNhieuDong: nhieuDong, giaTri: dong, banNhap: null });
        sec.ds = khoa;
      }
      s.truong.forEach((o, i) => {
        dsChu.push({ _id: `${t.id}|${s.id}|${i}`, trang: t.id, section: s.id, thuTu: i, nhan: o.nhan, tep: o.tep, dong: o.dong, goc: o.chu, giaTri: o.chu, banNhap: null, timKiem: boDau(o.chu) });
      });
      return sec;
    });
    dsTrang.push({ _id: t.id, ten: t.ten, url: t.url, thuTu, section });
  });

  const [chuCu, dsCu] = await Promise.all([
    b.chuWeb.find({ $or: [{ $expr: { $ne: ["$giaTri", "$goc"] } }, { banNhap: { $ne: null } }] }).toArray(),
    b.danhSachWeb.find({}).toArray(),
  ]);
  const theoTrang = new Map(chuCu.map((o) => [`${o.trang}|${khoaChu(o.goc)}`, o]));
  const theoGoc = new Map(chuCu.map((o) => [khoaChu(o.goc), o]));
  let giuSua = 0;
  for (const o of dsChu) {
    const cu = theoTrang.get(`${o.trang}|${khoaChu(o.goc)}`) ?? theoGoc.get(khoaChu(o.goc));
    if (!cu) continue;
    giuSua++;
    o.giaTri = cu.giaTri;
    o.banNhap = cu.banNhap;
    o.timKiem = boDau(`${cu.giaTri} ${cu.banNhap ?? ""}`);
    if (cu.suaBoi) o.suaBoi = cu.suaBoi;
    if (cu.suaLuc) o.suaLuc = cu.suaLuc;
  }
  for (const d of dsDanhSach) {
    const cu = dsCu.find((x) => x._id === d._id);
    if (cu && JSON.stringify(cu.cot) === JSON.stringify(d.cot)) {
      d.giaTri = cu.giaTri;
      d.banNhap = cu.banNhap;
    }
  }
  await Promise.all([ghiDe(b.trangWeb, dsTrang), ghiDe(b.chuWeb, dsChu), ghiDe(b.danhSachWeb, dsDanhSach)]);
  return { trang: dsTrang.length, chu: dsChu.length, giuSua };
}

/**
 * Thêm giải pháp, trang chính sách có trong code mà bảng chưa có (theo slug). KHÔNG BAO GIỜ ghi đè bản đã có:
 * nội dung ở MongoDB là bản thật, sửa ở trang quản trị; code chỉ là bản nạp lần đầu (và mục mới thêm khi code có trang mới).
 */
export async function themNoiDungThieu(): Promise<{ giaiPhap: number; chinhSach: number }> {
  const b = bang();
  const them = async <T extends { slug: string }>(c: Collection<BanGhiNoiDung<T>>, ds: T[]): Promise<number> => {
    const co = new Set((await c.find({}, { projection: { _id: 1 } }).toArray()).map((x) => x._id));
    const tong = await c.countDocuments();
    const moi: BanGhiNoiDung<T>[] = ds.filter((x) => !co.has(x.slug)).map((x, i) => ({ _id: x.slug, thuTu: tong + i, giaTri: x, banNhap: null, phienBan: 1, xuatBanLuc: null }));
    if (moi.length) await c.insertMany(moi as OptionalUnlessRequiredId<BanGhiNoiDung<T>>[]);
    return moi.length;
  };
  const [giaiPhap, chinhSach] = await Promise.all([them(b.giaiPhap, DS_GIAI_PHAP), them(b.chinhSach, DS_CHINH_SACH)]);
  return { giaiPhap, chinhSach };
}

/**
 * Nạp lần đầu (cơ sở dữ liệu trống): như bước cài đặt của WordPress. Đã có dữ liệu thì từ chối (409): trang quản trị không có
 * đường nào ghi đè nội dung đã sửa bằng bản trong code. Chữ mới thêm trong code đi vào bằng lệnh `db:seed` lúc đưa code lên.
 */
export async function napDuLieuGoc(): Promise<KetQuaNap> {
  const b = bang();
  if ((await b.trangWeb.countDocuments()) > 0) throw conflict("Đã có dữ liệu, không nạp lại. Chữ mới trong code đi vào bằng lệnh db:seed lúc đưa code lên.");
  const kqChu = await ghiChuTuCode();
  await themNoiDungThieu();

  // Bài viết, vị trí tuyển dụng, thông tin chung là dữ liệu người dùng sửa: chỉ nạp lần đầu (bảng trống), không bao giờ xoá.
  if (!(await b.baiViet.countDocuments()))
    await b.baiViet.insertMany(
      DS_BAI_VIET.map((x) => ({
        _id: x.slug,
        slug: x.slug,
        chuDe: x.chuDe,
        tieuDe: x.tieuDe,
        tomTat: x.tomTat,
        noiDung: x.noiDung,
        anh: x.anh ?? "",
        moTaAnh: x.moTaAnh ?? "",
        bieuTuong: x.bieuTuong,
        mauBia: x.mauBia,
        phutDoc: x.phutDoc,
        noiBat: x.noiBat ?? false,
        khongIndex: x.khongIndex ?? false,
        ...(x.video ? { video: x.video } : {}),
        ngayDang: x.ngayDang,
        tacGia: x.tacGia,
        trangThai: "da-dang" as const,
        luotXem: 0,
      })),
    );
  if (!(await b.viTri.countDocuments())) await b.viTri.insertMany(DS_VI_TRI_TUYEN_DUNG.map((v, thuTu) => ({ _id: v.id, giaTri: v, trangThai: "dang-tuyen" as const, soLuong: 1, thuTu })));

  // Mục menu luôn có ô "Chưa làm" để bật tắt được trong quản trị.
  const chuanMenu = (ds: MucMenu[]) => ds.map((m) => ({ nhan: m.nhan, duongDan: m.duongDan, dangPhatTrien: m.dangPhatTrien ?? false }));
  const chHienCo = await b.cauHinh.findOne({ _id: "site" });
  if (!chHienCo)
    await b.cauHinh.insertOne({ _id: "site", thuTu: 0, giaTri: { ...CAU_HINH_SITE, menuChinh: chuanMenu(CAU_HINH_SITE.menuChinh), chinhSach: chuanMenu(CAU_HINH_SITE.chinhSach) }, banNhap: null, phienBan: 1, xuatBanLuc: null });
  else if (chHienCo.giaTri.menuChinh.some((m) => m.dangPhatTrien === undefined))
    await b.cauHinh.updateOne({ _id: "site" }, { $set: { "giaTri.menuChinh": chuanMenu(chHienCo.giaTri.menuChinh), "giaTri.chinhSach": chuanMenu(chHienCo.giaTri.chinhSach) } });

  const anh = await keAnhGiaoDien();

  if ((await b.phongBan.countDocuments()) === 0)
    await b.phongBan.insertMany([
      { _id: "tu-van", ten: "Tư vấn giải pháp", email: "", thuTu: 0 },
      { _id: "tuyen-dung", ten: "Tuyển dụng", email: "", thuTu: 1 },
    ]);

  return { trang: kqChu.trang, chu: kqChu.chu, giaiPhap: DS_GIAI_PHAP.length, chinhSach: DS_CHINH_SACH.length, baiViet: DS_BAI_VIET.length, viTri: DS_VI_TRI_TUYEN_DUNG.length, anh };
}

/**
 * Thư viện ảnh: kê lại ảnh giao diện theo data/anh-web.json (ke-web), giữ alt đã sửa, thêm ảnh mới.
 * Ảnh giao diện không còn trong code thì đánh dấu xoá mềm. Ảnh tải lên (/kho-anh/...) không bao giờ bị đụng tới.
 * Chạy khi nạp lần đầu và mỗi lần db:seed. Trả số ảnh giao diện.
 */
export async function keAnhGiaoDien(): Promise<number> {
  const b = bang();
  const alt = altCoSan();
  const daCo = new Map((await b.anh.find({}, { projection: { alt: 1 } }).toArray()).map((a) => [a._id, a.alt]));
  await b.anh.updateMany(
    { _id: { $regex: "^/images/", $nin: ANH_GIAO_DIEN.map((t) => t.duong) }, xoaLuc: { $exists: false } },
    { $set: { xoaLuc: new Date() } },
  );
  if (ANH_GIAO_DIEN.length)
    await b.anh.bulkWrite(
      ANH_GIAO_DIEN.map((t) => ({
        updateOne: {
          filter: { _id: t.duong },
          update: {
            $set: { ten: t.ten, duong: t.duong, thuMuc: t.thuMuc, rong: t.rong, cao: t.cao, kb: t.kb },
            $setOnInsert: { alt: daCo.get(t.duong) ?? alt.get(t.duong) ?? "", luc: new Date() },
          },
          upsert: true,
        },
      })),
    );
  return ANH_GIAO_DIEN.length;
}
