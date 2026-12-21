import type { CauHinhSite, ChinhSach, GiaiPhap } from "@kiosk-ai/shared/types";
import type { BanGhiNoiDung } from "@/lib/kieu";
import { api, hoacNull, maDuong } from "@/lib/api";

/**
 * Đọc bản ghi có nháp, xuất bản, phiên bản: giải pháp, chính sách, thông tin chung (menu, chân trang).
 * Gọi backend (chỉ chạy ở máy chủ Next).
 */

/** Giải pháp, chính sách đều dưới 20 mục: lấy một lần tối đa 200 dòng. */
const MOT_LAN = { limit: 200 };

export async function dsGiaiPhap(): Promise<BanGhiNoiDung<GiaiPhap>[]> {
  return api<BanGhiNoiDung<GiaiPhap>[]>("/website/ban-ghi/giai-phap", { query: MOT_LAN });
}

export async function motGiaiPhap(slug: string): Promise<BanGhiNoiDung<GiaiPhap> | null> {
  return hoacNull(api<BanGhiNoiDung<GiaiPhap>>(`/website/ban-ghi/giai-phap/${maDuong(slug)}`));
}

export async function dsChinhSach(): Promise<BanGhiNoiDung<ChinhSach>[]> {
  return api<BanGhiNoiDung<ChinhSach>[]>("/website/ban-ghi/chinh-sach", { query: MOT_LAN });
}

export async function motChinhSach(slug: string): Promise<BanGhiNoiDung<ChinhSach> | null> {
  return hoacNull(api<BanGhiNoiDung<ChinhSach>>(`/website/ban-ghi/chinh-sach/${maDuong(slug)}`));
}

/** Thông tin chung, menu, chân trang (một bản ghi "site"). null khi chưa nạp dữ liệu. */
export async function cauHinhSite(): Promise<BanGhiNoiDung<CauHinhSite> | null> {
  return hoacNull(api<BanGhiNoiDung<CauHinhSite>>("/website/ban-ghi/cau-hinh/site"));
}
