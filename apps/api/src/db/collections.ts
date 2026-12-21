import type {
  AnhLuu,
  BaiVietLuu,
  BanGhiNoiDung,
  BoDem,
  CauHinhSite,
  ChanSpam,
  ChinhSach,
  ChuWeb,
  DanhSachWeb,
  GiaiPhap,
  HoSoLuu,
  LuotGui,
  NhanTinLuu,
  NhatKy,
  PhongBanLuu,
  TrangWeb,
  ViTriLuu,
  YeuCauLuu,
} from "@kiosk-ai/shared/types";
import { getDb } from "./client.js";

/**
 * Tên bảng (collection) của phần website. Mọi bảng có tiền tố `web_` để sau gộp chung cơ sở dữ liệu với ERP Long Đỗ
 * không đụng bảng của ERP (ERP đã có `phong_ban`, `nhat_ky`...). Gộp vào ERP thì chép khối này vào COLLECTIONS của ERP.
 */
export const COLLECTIONS = {
  trangWeb: "web_trang",
  chuWeb: "web_chu",
  danhSachWeb: "web_danh_sach",
  giaiPhap: "web_giai_phap",
  chinhSach: "web_chinh_sach",
  cauHinh: "web_cau_hinh",
  baiViet: "web_bai_viet",
  viTri: "web_vi_tri",
  hoSo: "web_ho_so",
  yeuCau: "web_yeu_cau",
  nhanTin: "web_nhan_tin",
  anh: "web_anh",
  phongBan: "web_phong_ban",
  nhatKy: "web_nhat_ky",
  luotGui: "web_luot_gui",
  chanSpam: "web_chan_spam",
  boDem: "web_bo_dem",
} as const;

/** Các bảng, có kiểu. Gọi trong service/repository: `const b = bang(); await b.yeuCau.find(...)`. */
export function bang() {
  const d = getDb();
  return {
    trangWeb: d.collection<TrangWeb>(COLLECTIONS.trangWeb),
    chuWeb: d.collection<ChuWeb>(COLLECTIONS.chuWeb),
    danhSachWeb: d.collection<DanhSachWeb>(COLLECTIONS.danhSachWeb),
    giaiPhap: d.collection<BanGhiNoiDung<GiaiPhap>>(COLLECTIONS.giaiPhap),
    chinhSach: d.collection<BanGhiNoiDung<ChinhSach>>(COLLECTIONS.chinhSach),
    /** Một bản ghi _id "site": thông tin chung, menu, chân trang, SEO. */
    cauHinh: d.collection<BanGhiNoiDung<CauHinhSite>>(COLLECTIONS.cauHinh),
    baiViet: d.collection<BaiVietLuu>(COLLECTIONS.baiViet),
    viTri: d.collection<ViTriLuu>(COLLECTIONS.viTri),
    hoSo: d.collection<HoSoLuu>(COLLECTIONS.hoSo),
    yeuCau: d.collection<YeuCauLuu>(COLLECTIONS.yeuCau),
    nhanTin: d.collection<NhanTinLuu>(COLLECTIONS.nhanTin),
    anh: d.collection<AnhLuu>(COLLECTIONS.anh),
    phongBan: d.collection<PhongBanLuu>(COLLECTIONS.phongBan),
    nhatKy: d.collection<NhatKy>(COLLECTIONS.nhatKy),
    luotGui: d.collection<LuotGui>(COLLECTIONS.luotGui),
    chanSpam: d.collection<ChanSpam>(COLLECTIONS.chanSpam),
    boDem: d.collection<BoDem>(COLLECTIONS.boDem),
  };
}
export type Bang = ReturnType<typeof bang>;
