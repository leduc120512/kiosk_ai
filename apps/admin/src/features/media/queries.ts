import type { AnhLuu } from "@/lib/kieu";
import { api, apiTrang } from "@/lib/api";
import type { Trang } from "@/lib/phan-trang";

/** Đọc thư viện ảnh (Media) cho các trang quản trị: gọi backend (chỉ chạy ở máy chủ Next). */

/** Mọi ảnh (chưa xoá) cho ô chọn ảnh: lấy lần lượt từng trang của backend. */
export async function dsAnh(): Promise<AnhLuu[]> {
  const ra: AnhLuu[] = [];
  for (let trang = 1; trang <= 20; trang++) {
    const kq = await apiTrang<AnhLuu>("/website/anh/chon", trang);
    ra.push(...kq.ds);
    if (!kq.ds.length || ra.length >= kq.tong) break;
  }
  return ra;
}

/** Ảnh kèm các chỗ đang dùng (dữ liệu web và code web), backend tính sẵn. */
export type AnhKemNoiDung = AnhLuu & { dung: string[] };

export async function dsAnhTrang(thuMuc: string, q: string, trang: number): Promise<Trang<AnhKemNoiDung> & { thuMucDs: { _id: string; n: number }[] }> {
  const [kq, dem] = await Promise.all([
    apiTrang<AnhKemNoiDung>("/website/anh", trang, { thuMuc, q: q.trim() }),
    api<{ tong: number; thuMuc: { ten: string; so: number }[] }>("/website/anh/thu-muc"),
  ]);
  return { ...kq, thuMucDs: dem.thuMuc.map((x) => ({ _id: x.ten, n: x.so })) };
}
