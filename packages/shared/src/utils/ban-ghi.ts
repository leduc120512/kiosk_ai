import type { KhoaHinh } from "../types/chinh-sach";
import { loiTuDai } from "./chu-web";
import { LOAI_KHUNG } from "./giai-phap";
import { KHOA_BIEU_TUONG } from "./website";

/*
 * Bản ghi có nháp (giải pháp, chính sách, thông tin chung): nhãn các ô, danh sách chọn của ô mang mã nội bộ, kiểm nội dung,
 * so hai bản. Dùng chung cho trang quản trị và backend để câu báo, nhật ký nói đúng tên ô người dùng thấy.
 */

/** Nhãn tiếng Việt cho khoá dữ liệu của giải pháp, chính sách (ô sửa trong quản trị). */
export const NHAN_KHOA: Record<string, string> = {
  slug: "Đường dẫn", ten: "Tên", tenGon: "Tên gọn", chuNoi: "Phần chữ tô màu trong tiêu đề", moTa: "Mô tả", tieuDe: "Tiêu đề", nhan: "Nhãn",
  moTaNgan: "Mô tả ngắn (dưới tiêu đề)", noiDung: "Nội dung", anh: "Ảnh", anhNho: "Ảnh nhỏ (ô chọn nhanh)", anhNen: "Ảnh nền banner",
  anhNenMobile: "Ảnh nền trên điện thoại", moTaAnh: "Mô tả ảnh (alt)", moTaAnhNen: "Mô tả ảnh nền (alt)", tomTat: "Tóm tắt một câu",
  loiIch: "Câu nêu lợi ích (tiêu đề khối)", gioiThieu: "Giới thiệu", phuHop: "Phù hợp với", nhanDuoc: "Khách nhận được", viDu: "Ví dụ thực tế",
  nganh: "Ngành", tinhHuong: "Tình huống", aiLam: "AI làm gì", video: "Video", tep: "Tệp mp4", youtube: "Mã YouTube", anhBia: "Ảnh hiện trước khi phát",
  loaiKhung: "Khung hình hiện",
  thoiLuong: "Thời lượng (giây)", ghiChu: "Ghi chú", bieuTuong: "Biểu tượng", seo: "SEO", apDungTu: "Áp dụng từ", capNhat: "Cập nhật lần cuối",
  yChinh: "Ba ý chính trên banner", hinh: "Biểu tượng", muc: "Các mục", khoi: "Khối", chu: "Chữ", cot: "Tiêu đề cột", hang: "Các hàng",
  ds: "Danh sách", mau: "Màu", khi: "Mốc", doan: "Đoạn văn", tin: "Tin nhắn mẫu", cua: "Ai nói", viec: "Việc", ngay: "Số ngày",
  giaHan: "Gia hạn tối đa (ngày)", so: "Con số", chucDanh: "Chức danh", lienHe: "Liên hệ", tyLe: "Tỷ lệ", soTaiKhoan: "Số tài khoản",
  chuTaiKhoan: "Chủ tài khoản", nganHang: "Ngân hàng", ma: "Mã", giaTri: "Giá trị", kenh: "Kênh", gio: "Giờ", baiLienQuan: "Bài liên quan (slug bài viết)",
  mucDo: "Mức độ", haiCot: "Thẻ rộng hai cột",
  // Thông tin chung, menu
  tenDayDu: "Tên đầy đủ", urlGoc: "Địa chỉ web (https://...)", ngonNgu: "Ngôn ngữ", menuChinh: "Menu chính", chinhSach: "Liên kết chân trang",
  duongDan: "Đường dẫn", dangPhatTrien: "Đang phát triển (bấm chỉ hiện thông báo)", tenPhapLy: "Tên pháp lý trên giấy phép",
  maSoDoanhNghiep: "Mã số doanh nghiệp, nơi cấp", hotline: "Hotline", email: "Email", diaChi: "Địa chỉ", zalo: "Số Zalo (nút nổi)",
  messenger: "Tên trang Facebook (nút Messenger)", gioLamViec: "Giờ làm việc (mỗi dòng một mục)", mangXaHoi: "Mạng xã hội",
  facebook: "Facebook", tiktok: "TikTok", linkedin: "LinkedIn", videoGioiThieu: "Video giới thiệu chung",
};

/** Tên tiếng Việt của biểu tượng trong ô chọn (khoá trong dữ liệu là chữ không dấu). */
export const TEN_BIEU_TUONG: Record<(typeof KHOA_BIEU_TUONG)[number], string> = {
  benhvien: "Bệnh viện", nganhang: "Ngân hàng", hanhchinh: "Hành chính", banle: "Bán lẻ", giaoduc: "Giáo dục", sanxuat: "Sản xuất", chat: "Trò chuyện", kenh: "Kênh",
  kiosk: "Kiosk", chungtu: "Chứng từ", agent: "Trợ lý AI", dulieu: "Dữ liệu", khien: "Khiên bảo vệ", bieudo: "Biểu đồ", mat: "Con mắt", lop: "Lớp xếp chồng", ma: "Mã lập trình", nguoi: "Người",
  tainghe: "Tai nghe", sach: "Sách", vi: "Ví tiền", dongho: "Đồng hồ", tim: "Trái tim", tenlua: "Tên lửa", vong: "Mũi tên vòng", phichcam: "Phích cắm", lich: "Lịch", sao: "Ngôi sao", khoa: "Khoá", danhsach: "Danh sách", qua: "Hộp quà",
};

const TEN_HINH: Record<KhoaHinh, string> = {
  an: "Ẩn (mắt gạch)", bieudo: "Biểu đồ", but: "Bút", camlai: "Cắm lại", can: "Cái cân", canhan: "Cá nhân", canhbao: "Cảnh báo", chat: "Trò chuyện", chon: "Chọn",
  chungtu: "Chứng từ", cookie: "Cookie", dienthoai: "Điện thoại", dongho: "Đồng hồ", dulieu: "Dữ liệu", dung: "Dấu tích", ghim: "Ghim vị trí", gui: "Gửi đi", hoadon: "Hoá đơn",
  hopdong: "Hợp đồng", khien: "Khiên bảo vệ", khoa: "Khoá", kiemlai: "Kiểm lại", kiosk: "Kiosk", lich: "Lịch", lop: "Lớp xếp chồng", ma: "Mã lập trình", mat: "Con mắt", may: "Máy tính",
  maychu: "Máy chủ", maydam: "Đám mây", motnguoi: "Một người", nganhang: "Ngân hàng", nguoi: "Nhóm người", qua: "Hộp quà", robot: "Robot", sao: "Ngôi sao", tai: "Tải về",
  tainghe: "Tai nghe", tenlua: "Tên lửa", thu: "Thư", tienve: "Tiền về", toanha: "Toà nhà", vantay: "Vân tay", vi: "Ví tiền", vong: "Mũi tên vòng", xacnhan: "Xác nhận", xoa: "Xoá",
};
const MAU_NHAN = { xam: "Xám", xanh: "Xanh dương", xanhla: "Xanh lá" };
const MAU_SO_SANH = { ...MAU_NHAN, khong: "Không có (gạch ngang)" };
const MAU_MOC = { vang: "Vàng", cam: "Cam", do: "Đỏ", den: "Đen", xanh: "Xanh dương", xam: "Xám" };

type DoiTuongLa = Record<string, unknown>;
const laDoiTuongLa = (x: unknown): x is DoiTuongLa => typeof x === "object" && x !== null && !Array.isArray(x);

/** Ô mang mã nội bộ (biểu tượng, màu, kênh...): mã và tên tiếng Việt để chọn. Ô chữ thường thì null. `cha`: đối tượng chứa ô. */
export function luaChonMa(khoa: string, cha: unknown): Record<string, string> | null {
  const c = laDoiTuongLa(cha) ? cha : {};
  switch (khoa) {
    case "bieuTuong":
      return TEN_BIEU_TUONG;
    case "loaiKhung":
      return LOAI_KHUNG;
    case "hinh":
      return TEN_HINH;
    case "mau":
      return "khi" in c ? MAU_MOC : "ds" in c ? MAU_SO_SANH : MAU_NHAN;
    case "mucDo":
      return { "khan-cap": "Khẩn cấp", cao: "Cao", thuong: "Thường" };
    case "cua":
      return { khach: "Khách", ai: "AI" };
    case "kenh":
      return { hotline: "Hotline", zalo: "Zalo", email: "Email" };
    default:
      return null;
  }
}

const nhanO = (khoa: string) => NHAN_KHOA[khoa] ?? khoa;
const noiO = (noi: string, khoa: string) => (noi ? `${noi} › ${nhanO(khoa)}` : nhanO(khoa));
const giong = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const O_NGAN = /^(ten|tenGon|tenDayDu|tieuDe|nhan|chuNoi|chucDanh|khi|viec|so|ngay|gio)$/;
/** Danh sách mà rỗng thì web mất hẳn phần đó. */
const KHONG_RONG = new Set(["menuChinh", "muc", "khoi"]);

/** Mọi chữ người dùng gõ trong một giá trị (bỏ ô mang mã). */
function cacChu(x: unknown, khoa = "", cha?: unknown): string[] {
  if (typeof x === "string") return khoa === "kieu" || luaChonMa(khoa, cha) ? [] : [x];
  if (Array.isArray(x)) return x.flatMap((y) => cacChu(y));
  return laDoiTuongLa(x) ? Object.entries(x).flatMap(([k, y]) => cacChu(y, k, x)) : [];
}

/**
 * Câu báo lỗi nội dung của bản ghi so với bản đang chạy, hoặc null: chữ quá dài, viết liền quá dài, dòng thêm để trống,
 * mã không có trong danh sách chọn, xoá hết danh sách bắt buộc. Chỗ giống bản đang chạy thì không xét.
 */
export function loiBanGhi(moi: unknown, chay: unknown, noi = "", khoa = "", cha?: unknown): string | null {
  if (giong(moi, chay)) return null;
  if (typeof moi === "string") {
    const chon = luaChonMa(khoa, cha);
    if (chon) return Object.hasOwn(chon, moi) ? null : `${noi}: chọn một mục trong danh sách.`;
    const toiDa = Math.max(O_NGAN.test(khoa) ? 150 : 3000, typeof chay === "string" ? chay.length : 0);
    if (moi.length > toiDa) return `${noi}: dài ${moi.length} ký tự, tối đa ${toiDa}.`;
    // Đường dẫn, email dài liền là bình thường.
    const loi = loiTuDai(moi.replace(/\S*(?:\/|@)\S*/g, ""));
    return loi && `${noi}: ${loi}`;
  }
  if (Array.isArray(moi)) {
    const cu: unknown[] = Array.isArray(chay) ? chay : [];
    if (!moi.length && cu.length && KHONG_RONG.has(khoa)) return `${noi}: phải còn ít nhất 1 dòng.`;
    const coSan = new Set(cu.map((x) => JSON.stringify(x)));
    for (const [i, x] of moi.entries()) {
      if (coSan.has(JSON.stringify(x))) continue;
      const chu = cacChu(x);
      if (chu.length && chu.every((y) => !y.trim())) return `${noi} ${i + 1}: đang trống hết. Điền hoặc xoá dòng này.`;
      const loi = loiBanGhi(x, cu[i], `${noi} ${i + 1}`, "", moi);
      if (loi) return loi;
    }
    return null;
  }
  if (laDoiTuongLa(moi)) {
    const cu = laDoiTuongLa(chay) ? chay : {};
    for (const [k, x] of Object.entries(moi)) {
      const loi = k === "kieu" ? null : loiBanGhi(x, cu[k], noiO(noi, k), k, moi);
      if (loi) return loi;
    }
  }
  return null;
}

/** Một chỗ khác nhau giữa hai bản, `noi` là đường tới ô theo nhãn trên form. */
export interface ChoKhac {
  noi: string;
  cu: string;
  moi: string;
}

function chuGon(x: unknown, khoa: string, cha: unknown): string {
  if (x === undefined || x === null) return "";
  if (typeof x === "string") return luaChonMa(khoa, cha)?.[x] ?? x;
  if (typeof x === "boolean") return x ? "Bật" : "Tắt";
  if (typeof x === "number") return String(x);
  return cacChu(x).filter((y) => y.trim()).join(" · ");
}

/** Mọi chỗ khác nhau giữa bản đang chạy và bản nháp (bỏ ngày cập nhật: máy tự ghi). */
export function soSanhBanGhi(cu: unknown, moi: unknown, noi = "", khoa = "", cha?: unknown): ChoKhac[] {
  if (giong(cu, moi) || khoa === "capNhat") return [];
  if (laDoiTuongLa(cu) && laDoiTuongLa(moi)) return [...new Set([...Object.keys(cu), ...Object.keys(moi)])].flatMap((k) => soSanhBanGhi(cu[k], moi[k], noiO(noi, k), k, moi));
  if (Array.isArray(cu) && Array.isArray(moi)) {
    if (cu.length === moi.length) return cu.flatMap((x, i) => soSanhBanGhi(x, moi[i], `${noi} ${i + 1}`, "", moi));
    const tapCu = new Set(cu.map((x) => JSON.stringify(x)));
    const tapMoi = new Set(moi.map((x) => JSON.stringify(x)));
    return [
      ...cu.filter((x) => !tapMoi.has(JSON.stringify(x))).map((x) => ({ noi: `${noi}: bỏ dòng`, cu: chuGon(x, "", cu) || "(trống)", moi: "" })),
      ...moi.filter((x) => !tapCu.has(JSON.stringify(x))).map((x) => ({ noi: `${noi}: thêm dòng`, cu: "", moi: chuGon(x, "", moi) || "(trống)" })),
    ];
  }
  return [{ noi, cu: chuGon(cu, khoa, cha), moi: chuGon(moi, khoa, cha) }];
}
