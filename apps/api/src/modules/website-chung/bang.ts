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
  NguoiDungLuu,
  NhanTinLuu,
  NhatKy,
  PhienLuu,
  PhongBanLuu,
  TrangWeb,
  ViTriLuu,
  YeuCauLuu,
} from "@kiosk-ai/shared/types";
import { getDb } from "../../db/client.js";
import type { TepAnhLuu } from "./kho-anh.js";
import type { TepCvLuu } from "./kho-cv.js";
import type { PhanVideoLuu, VideoLuu } from "./kho-video.js";

/**
 * Tên bảng (collection) của phần website. Mọi bảng có tiền tố `web_` để sau gộp chung cơ sở dữ liệu với ERP Long Đỗ
 * không đụng bảng của ERP (ERP đã có `phong_ban`, `nhat_ky`...). Tệp này nằm trong modules/website-chung nên gộp vào ERP
 * chỉ cần chép thư mục, không phải sửa db/collections.ts của ERP.
 */
export const BANG_WEB = {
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
  /** Tệp ảnh tải lên ở quản trị (`_id` là đường /kho-anh/...webp). Thông tin ảnh ở web_anh. */
  khoAnh: "web_kho_anh",
  /** Video tải lên ở quản trị (`_id` là đường /kho-video/...mp4) và các phần tệp của nó. */
  khoVideo: "web_kho_video",
  khoVideoPhan: "web_kho_video_phan",
  /** Tệp CV ứng viên (`_id` là mã hồ sơ), không có đường công khai. */
  khoCv: "web_kho_cv",
  phongBan: "web_phong_ban",
  nhatKy: "web_nhat_ky",
  luotGui: "web_luot_gui",
  chanSpam: "web_chan_spam",
  boDem: "web_bo_dem",
  /** Tài khoản, phiên đăng nhập quản trị. Gộp vào ERP thì bỏ hai bảng này (dùng tài khoản ERP). */
  nguoiDung: "web_nguoi_dung",
  phien: "web_phien",
} as const;

/** Các bảng, có kiểu. Gọi trong service/repository: `const b = bang(); await b.yeuCau.find(...)`. */
export function bang() {
  const d = getDb();
  return {
    trangWeb: d.collection<TrangWeb>(BANG_WEB.trangWeb),
    chuWeb: d.collection<ChuWeb>(BANG_WEB.chuWeb),
    danhSachWeb: d.collection<DanhSachWeb>(BANG_WEB.danhSachWeb),
    giaiPhap: d.collection<BanGhiNoiDung<GiaiPhap>>(BANG_WEB.giaiPhap),
    chinhSach: d.collection<BanGhiNoiDung<ChinhSach>>(BANG_WEB.chinhSach),
    /** Một bản ghi _id "site": thông tin chung, menu, chân trang, SEO. */
    cauHinh: d.collection<BanGhiNoiDung<CauHinhSite>>(BANG_WEB.cauHinh),
    baiViet: d.collection<BaiVietLuu>(BANG_WEB.baiViet),
    viTri: d.collection<ViTriLuu>(BANG_WEB.viTri),
    hoSo: d.collection<HoSoLuu>(BANG_WEB.hoSo),
    yeuCau: d.collection<YeuCauLuu>(BANG_WEB.yeuCau),
    nhanTin: d.collection<NhanTinLuu>(BANG_WEB.nhanTin),
    anh: d.collection<AnhLuu>(BANG_WEB.anh),
    khoAnh: d.collection<TepAnhLuu>(BANG_WEB.khoAnh),
    khoVideo: d.collection<VideoLuu>(BANG_WEB.khoVideo),
    khoVideoPhan: d.collection<PhanVideoLuu>(BANG_WEB.khoVideoPhan),
    khoCv: d.collection<TepCvLuu>(BANG_WEB.khoCv),
    phongBan: d.collection<PhongBanLuu>(BANG_WEB.phongBan),
    nhatKy: d.collection<NhatKy>(BANG_WEB.nhatKy),
    luotGui: d.collection<LuotGui>(BANG_WEB.luotGui),
    chanSpam: d.collection<ChanSpam>(BANG_WEB.chanSpam),
    boDem: d.collection<BoDem>(BANG_WEB.boDem),
    nguoiDung: d.collection<NguoiDungLuu>(BANG_WEB.nguoiDung),
    phien: d.collection<PhienLuu>(BANG_WEB.phien),
  };
}
export type Bang = ReturnType<typeof bang>;
