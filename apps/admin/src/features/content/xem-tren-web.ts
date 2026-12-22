import { motBaiDangHien, motViTriDangTuyen } from "./trang-mau";
import { dsChinhSach, dsGiaiPhap } from "@/features/records/queries";
import { thongTinWeb } from "@/features/dashboard/queries";

/*
 * Link mở web đúng phần đang sửa. Web hiện bản ĐÃ XUẤT BẢN, không hiện bản nháp.
 * Phần có sẵn mã neo (id) thì dùng neo; phần khác dùng "#:~:text=" để trình duyệt tự cuộn tới câu tiêu đề và tô sáng.
 */

/** Mã neo có sẵn trong code web, theo "trang/phần". Chuỗi rỗng là đầu trang. */
const NEO: Record<string, string> = {
  "trang-chu/KhoiHero": "",
  "trang-chu/kich-ban-demo": "demo-nganh",
  "trang-chu/KhoiTinhNang": "tinh-nang",
  "trang-chu/KhoiGiaiPhap": "demo",
  "trang-chu/KhoiCacBuoc": "cach-lam",
  "trang-chu/KhoiBangGia": "goi",
  "trang-chu/KhoiCauHoi": "cau-hoi",
  "trang-chu/KhoiLienHe": "lien-he",
  "ve-chung-toi/DauTrang": "",
  "ve-chung-toi/KhoiUocTinh": "uoc-tinh",
  "tuyen-dung/TimViec": "vi-tri",
  "chinh-sach-khung/DauChinhSach": "",
  "tim-kiem/TabKetQua": "",
  "tim-kiem/TheViTri": "",
  "chung/header": "",
};

/** Phần chỉ hiện khi bấm mở, khi có lỗi hoặc chỉ Google đọc: không có chỗ để cuộn tới. */
const KHONG_THAY = new Set(["seo", "nut-noi", "popup-lien-he", "dang-nhap", "tro-ly", "tro-ly-tra-loi", "video", "chu-chung", "loi", "HopUngTuyen"]);

const AN = /người khiếm thị|Báo |Khi |Gửi xong|Chữ gợi ý|rê chuột|Mô tả ảnh|Đường dẫn/;

/** Câu để trình duyệt tìm: ưu tiên tiêu đề, bỏ câu có chỗ tự điền, xuống dòng hoặc chữ không hiện sẵn trên trang. */
function cauDeTim(o: { nhan: string; giaTri: string }[]): string | null {
  const duoc = o.filter((x) => !AN.test(x.nhan) && x.giaTri.trim().length > 3 && !/[{}\n]|\[\[/.test(x.giaTri));
  const chon = duoc.find((x) => /tiêu đề/i.test(x.nhan)) ?? duoc[0];
  return chon ? chon.giaTri.replaceAll("**", "").trim() : null;
}

export function linkXemPhan(urlTrang: string, trang: string, phan: string, o: { nhan: string; giaTri: string }[]): string | null {
  if (KHONG_THAY.has(phan)) return null;
  const neo = NEO[`${trang}/${phan}`];
  if (neo !== undefined) return neo ? `${urlTrang}#${neo}` : urlTrang;
  if (phan === "NoiDungBanner") return urlTrang;
  const cau = cauDeTim(o);
  // Dấu "-" và "," có nghĩa riêng trong text fragment nên phải mã hoá thêm.
  return cau ? `${urlTrang}#:~:text=${encodeURIComponent(cau).replaceAll("-", "%2D")}` : urlTrang;
}

/** Địa chỉ thật trên web của một trang; trang dạng [slug] thì lấy một mục đang hiện làm ví dụ. null khi chưa có mục nào. */
export async function urlTrangMau(id: string, url: string): Promise<string | null> {
  const { urlWeb } = await thongTinWeb();
  const goc = urlWeb.replace(/\/$/, "");
  if (!url.includes("[")) return `${goc}${url === "/" ? "/" : url}`;
  const mau = {
    "giai-phap-chi-tiet": async () => (await dsGiaiPhap())[0]?._id,
    "chinh-sach-khung": async () => (await dsChinhSach())[0]?._id,
    "tin-tuc-chi-tiet": motBaiDangHien,
    "tuyen-dung-chi-tiet": motViTriDangTuyen,
  }[id];
  const slug = await mau?.().catch(() => undefined);
  return slug ? `${goc}${url.replace(/\[[^\]]+\]/, slug)}` : null;
}
