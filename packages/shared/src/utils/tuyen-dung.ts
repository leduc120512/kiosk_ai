import type { ViTriTuyenDung } from "../types";
import { khopTuKhoa } from "./tim-chu";

/** Giá trị các ô tìm ở trang Tuyển dụng. Chuỗi rỗng là không lọc theo ô đó. */
export interface BoLocViTri {
  tuKhoa: string;
  nganh: string;
  kinhNghiem: string;
  /** `ten` của một mục trong KHOANG_LUONG. */
  luong: string;
}

export const THOA_THUAN = "Thoả thuận";

/** Các khoảng lương để lọc, triệu đồng mỗi tháng. */
export const KHOANG_LUONG = [
  { ten: "Dưới 15 triệu", tu: 0, den: 15 },
  { ten: "15 đến 25 triệu", tu: 15, den: 25 },
  { ten: "Trên 25 triệu", tu: 25, den: Infinity },
] as const;

export const dinhDangLuong = (luong: ViTriTuyenDung["luong"]): string => {
  if (!luong) return THOA_THUAN;
  return luong.den ? `${luong.tu} đến ${luong.den} triệu` : `Từ ${luong.tu} triệu`;
};

/** Lương của vị trí có chạm vào khoảng đang chọn không, vd 20 đến 35 triệu thuộc cả "15 đến 25" và "Trên 25". */
const hopLuong = (luong: ViTriTuyenDung["luong"], chon: string): boolean => {
  if (!luong) return chon === THOA_THUAN;
  const k = KHOANG_LUONG.find((x) => x.ten === chon);
  return k !== undefined && luong.tu < k.den && (luong.den ?? Infinity) > k.tu;
};

/** Lọc vị trí: mọi ô đã chọn đều phải khớp. Từ khoá tìm trong tên và ngành, không phân biệt dấu và thứ tự từ. */
export function locViTri(ds: ViTriTuyenDung[], { tuKhoa, nganh, kinhNghiem, luong }: BoLocViTri): ViTriTuyenDung[] {
  return ds.filter(
    (v) =>
      khopTuKhoa(`${v.ten} ${v.phongBan}`, tuKhoa) &&
      (!nganh || v.phongBan === nganh) &&
      (!kinhNghiem || v.kinhNghiem === kinhNghiem) &&
      (!luong || hopLuong(v.luong, luong)),
  );
}

/** Lựa chọn cho các ô tìm, chỉ lấy giá trị đang có vị trí để không chọn ra danh sách rỗng. */
export function luaChonLoc(ds: ViTriTuyenDung[]) {
  const khacNhau = (gt: string[]) => [...new Set(gt)];
  return {
    nganh: khacNhau(ds.map((v) => v.phongBan)),
    kinhNghiem: khacNhau(ds.map((v) => v.kinhNghiem)).sort((a, b) => a.localeCompare(b, "vi", { numeric: true })),
    luong: [...KHOANG_LUONG.map((k) => k.ten as string), THOA_THUAN].filter((ten) => ds.some((v) => hopLuong(v.luong, ten))),
  };
}
