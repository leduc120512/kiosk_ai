import { DS_BAI_VIET, DS_GIAI_PHAP, DS_VI_TRI_TUYEN_DUNG, DU_LIEU_TRANG_CHU } from "../data";
import type { NguonDuLieu } from "./nguon-du-lieu";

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
  async layViTriTuyenDung(locTheoDiaDiem) {
    if (!locTheoDiaDiem) return DS_VI_TRI_TUYEN_DUNG;
    return DS_VI_TRI_TUYEN_DUNG.filter((v) => v.diaDiem === locTheoDiaDiem);
  },
  async guiYeuCauTuVan() {
    // Chưa có backend: chỉ báo đã nhận, không gửi đi đâu.
    return { daNhan: true };
  },
};
