import type { AnhLuu, ChoDungAnh } from "@/lib/kieu";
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
export type AnhKemNoiDung = AnhLuu & { dung: ChoDungAnh[] };

interface LocAnh {
  thuMuc: string;
  q: string;
  /** Chỉ ảnh chưa có mô tả. */
  thieuMoTa: boolean;
  trang: number;
}

export async function dsAnhTrang({ thuMuc, q, thieuMoTa, trang }: LocAnh): Promise<Trang<AnhKemNoiDung> & { tatCa: number; soThieuMoTa: number; thuMucDs: { _id: string; n: number }[] }> {
  const [kq, dem] = await Promise.all([
    apiTrang<AnhKemNoiDung>("/website/anh", trang, { thuMuc, q: q.trim(), thieuMoTa: thieuMoTa ? "1" : "" }),
    api<{ tong: number; thieuMoTa: number; thuMuc: { ten: string; so: number }[] }>("/website/anh/thu-muc"),
  ]);
  return { ...kq, tatCa: dem.tong, soThieuMoTa: dem.thieuMoTa, thuMucDs: dem.thuMuc.map((x) => ({ _id: x.ten, n: x.so })) };
}

/** Ảnh trên địa chỉ (?anh=..., từ "Thêm vào..." ở Thư viện ảnh). Chỉ nhận ảnh có thật trong thư viện. */
export async function anhThem(duong: string | undefined): Promise<AnhLuu | undefined> {
  return duong ? (await dsAnh()).find((a) => a.duong === duong) : undefined;
}
