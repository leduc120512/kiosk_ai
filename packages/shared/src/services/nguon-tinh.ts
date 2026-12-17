import { DS_BAI_VIET, DS_GIAI_PHAP, DS_VI_TRI_TUYEN_DUNG, DU_LIEU_TRANG_CHU } from "../data";
import type { NguonDuLieu } from "./nguon-du-lieu";
import { guiTinh } from "./nguon-gui";

/**
 * Nội dung chính sách dài (khoảng 40 KB) nên tải động: khung trợ lý chạy nguồn này ở trình duyệt, không kéo theo phần nó không dùng.
 */
const taiChinhSach = async () => (await import("../data/chinh-sach")).DS_CHINH_SACH;

/** Nguồn dữ liệu tĩnh: dùng trong lúc chưa có backend. */
export const nguonTinh: NguonDuLieu = {
  async layTrangChu() {
    return DU_LIEU_TRANG_CHU;
  },
  async layDanhSachGiaiPhap() {
    return DS_GIAI_PHAP;
  },
  async layGiaiPhap(slug) {
    return DS_GIAI_PHAP.find((g) => g.slug === slug) ?? null;
  },
  async layDanhSachBaiViet() {
    return [...DS_BAI_VIET].sort((a, b) => b.ngayDang.localeCompare(a.ngayDang));
  },
  async layBaiViet(slug) {
    return DS_BAI_VIET.find((b) => b.slug === slug) ?? null;
  },
  async layDanhSachChinhSach() {
    return taiChinhSach();
  },
  async layChinhSach(slug) {
    return (await taiChinhSach()).find((c) => c.slug === slug) ?? null;
  },
  async layViTriTuyenDung() {
    const homNay = new Date().toISOString().slice(0, 10);
    // Vị trí tuyển gấp lên đầu, còn lại giữ thứ tự trong data (sort ổn định).
    return DS_VI_TRI_TUYEN_DUNG.filter((v) => v.hanNop >= homNay).sort((a, b) => Number(Boolean(b.tuyenGap)) - Number(Boolean(a.tuyenGap)));
  },
  // Gửi form: dùng chung với guiTinh (form ở trình duyệt gọi guiTinh, không kéo data tĩnh theo).
  ...guiTinh,
};
