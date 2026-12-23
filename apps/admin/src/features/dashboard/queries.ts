import { cache } from "react";
import type { BaiVietLuu, DongNhatKy, YeuCauLuu } from "@/lib/kieu";
import { api, apiTrang } from "@/lib/api";

/** Đọc số liệu Bảng tin, thẻ trạng thái website, nhật ký qua backend (chỉ chạy ở máy chủ Next). */

export interface SoDem {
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

/** Số đếm cho cột trái, đầu trang. Gọi nhiều lần trong một lượt vẽ trang thì chỉ hỏi backend một lần. */
export const soDem = cache((): Promise<SoDem> => api<SoDem>("/website/tong-quan/so-dem"));

const khung = cache(() => api<{ tenMien: string; urlWeb: string; xuatBanCuoi: Date | null }>("/website/tong-quan/khung"));

/** Lần xuất bản gần nhất (theo nhật ký), cho thẻ trạng thái website. */
export async function xuatBanCuoi(): Promise<Date | null> {
  return (await khung()).xuatBanCuoi;
}

/** Tên miền, URL web cho thẻ trạng thái: lấy ở Thông tin chung, chưa có thì lấy cấu hình trong code. */
export async function thongTinWeb(): Promise<{ tenMien: string; urlWeb: string }> {
  const k = await khung();
  return { tenMien: k.tenMien, urlWeb: k.urlWeb };
}

/** Vài dòng nhật ký mới nhất. */
export async function nhatKy(soDong: number): Promise<DongNhatKy[]> {
  return api<DongNhatKy[]>("/website/nhat-ky", { query: { limit: soDong } });
}

export async function nhatKyTrang(trang: number, loc: { nguoi: string; loai: string; tu: string; den: string }) {
  return apiTrang<DongNhatKy>("/website/nhat-ky", trang, loc);
}

/** Những người có trong nhật ký, cho ô lọc. */
export function nguoiNhatKy(): Promise<{ id: string; ten: string }[]> {
  return api<{ id: string; ten: string }[]>("/website/nhat-ky/nguoi");
}

export interface DongNhap {
  ten: string;
  noi: string;
  href: string;
  ai?: string;
  luc?: Date;
}

type Dem = Record<string, number>;

interface TongQuanApi {
  soDem: SoDem;
  soNhap: number;
  nhap: DongNhap[];
  dangHien: number;
  conLai: number;
  baiNhap: Pick<BaiVietLuu, "_id" | "tieuDe" | "chuDe" | "tacGia" | "anh">[];
  yeuCauMoi: Pick<YeuCauLuu, "_id" | "hoTen" | "nhuCau" | "luc" | "nguon">[];
  bieuDo: {
    ngay: { khoa: string; nhan: string; n: number }[];
    theoTrangThai: Dem;
    theoNguon: Dem;
    hoSoTheoViTri: { ten: string; n: number }[];
    hoSoTheoTrangThai: Dem;
  };
  nhatKy: DongNhatKy[];
}

/**
 * Mọi số liệu trang Tổng quan trong một lần gọi: số đếm, chỗ chờ xuất bản (6 chỗ mới nhất, `soNhap` là tổng),
 * bài nháp, yêu cầu mới, biểu đồ (yêu cầu 30 ngày, theo trạng thái, theo nguồn; hồ sơ theo vị trí, trạng thái), hoạt động gần đây.
 */
export async function tongQuan() {
  const d = await api<TongQuanApi>("/website/tong-quan");
  const bd = d.bieuDo;
  // JSON không có Map: đổi lại để trang tra theo khoá trạng thái, nguồn.
  const thanhMap = (x: Dem) => new Map<string, number>(Object.entries(x));
  return {
    ...d,
    bieuDo: {
      ngay: bd.ngay,
      theoTrangThai: thanhMap(bd.theoTrangThai),
      theoNguon: thanhMap(bd.theoNguon),
      hoSoTheoViTri: bd.hoSoTheoViTri,
      hoSoTheoTrangThai: thanhMap(bd.hoSoTheoTrangThai),
    },
  };
}
