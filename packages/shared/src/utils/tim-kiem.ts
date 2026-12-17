import type { BaiViet, ChinhSach, GiaiPhap, Video, ViTriTuyenDung } from "../types";
import { boDau } from "./tim-chu";

/** Một video tìm được, kèm trang nói kỹ hơn về nó. */
export interface VideoTimThay {
  video: Video;
  moTa: string;
  duongDan: string;
}

export interface NguonTimKiem {
  baiViet: BaiViet[];
  giaiPhap: GiaiPhap[];
  video: VideoTimThay[];
  tuyenDung: ViTriTuyenDung[];
  chinhSach: ChinhSach[];
}

/** Từ khoá dài quá mức này thì cắt bớt. */
export const TU_KHOA_TOI_DA = 80;

const tachTu = (chu: string) => boDau(chu).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Mỗi từ trong từ khoá phải là phần đầu của một từ trong `chu`: gõ "AI" ra "AI", không ra "triển khai". */
function khopDauTu(chu: string, tuKhoa: string[]): boolean {
  const tu = tachTu(chu);
  return tuKhoa.every((k) => tu.some((t) => t.startsWith(k)));
}

/** Lọc theo từ khoá, mục khớp ngay ở tên xếp trước mục chỉ khớp ở phần chữ. */
function loc<T>(ds: T[], tuKhoa: string[], ten: (x: T) => string, chu: (x: T) => string): T[] {
  const khop = ds.filter((x) => khopDauTu(`${ten(x)} ${chu(x)}`, tuKhoa));
  const trung = new Set(khop.filter((x) => khopDauTu(ten(x), tuKhoa)));
  return [...trung, ...khop.filter((x) => !trung.has(x))];
}

/**
 * Tìm trên toàn web, không phân biệt dấu, hoa thường và thứ tự từ. Từ khoá không có chữ, số nào thì không ra gì.
 * Mỗi nhóm có thêm tên nhóm trong phần chữ, nên gõ "tuyển dụng" là ra mọi vị trí.
 */
export function timTrongWeb(n: NguonTimKiem, tuKhoa: string): NguonTimKiem {
  const tu = tachTu(tuKhoa);
  if (tu.length === 0) return { baiViet: [], giaiPhap: [], video: [], tuyenDung: [], chinhSach: [] };
  return {
    baiViet: loc(n.baiViet, tu, (b) => b.tieuDe, (b) => `${b.tomTat} ${b.chuDe} tin tức bài viết`),
    giaiPhap: loc(n.giaiPhap, tu, (g) => `${g.ten} ${g.tieuDe}`, (g) => [g.tomTat, g.moTaNgan, g.loiIch, g.gioiThieu, ...g.noiDung, "giải pháp dịch vụ"].join(" ")),
    video: loc(n.video, tu, (v) => v.video.ten, (v) => `${v.moTa} video`),
    tuyenDung: loc(n.tuyenDung, tu, (v) => v.ten, (v) => `${v.phongBan} ${v.diaDiem} tuyển dụng việc làm`),
    chinhSach: loc(n.chinhSach, tu, (c) => c.ten, (c) => [c.moTa, ...c.muc.map((m) => m.ten), "chính sách điều khoản"].join(" ")),
  };
}
