import { create } from "zustand";
import type { Video } from "../types";

/** Trạng thái giao diện dùng chung (không phải dữ liệu server). */
interface TrangThaiGiaoDien {
  moDangNhap: boolean;
  /** Popup "Nhận tư vấn": mở khi bấm nút liên hệ mà form ở xa (hoặc ở trang khác). */
  moLienHe: boolean;
  moMenuMobile: boolean;
  /** Hộp ứng tuyển: null là đóng, "" là gửi hồ sơ chung, còn lại là id vị trí. */
  ungTuyen: string | null;
  /** Video đang mở trong hộp phát, null là đóng. */
  video: Video | null;
  thongBao: string | null;
  batDangNhap: () => void;
  tatDangNhap: () => void;
  batLienHe: () => void;
  tatLienHe: () => void;
  batUngTuyen: (idViTri: string) => void;
  tatUngTuyen: () => void;
  batVideo: (video: Video) => void;
  tatVideo: () => void;
  datMenuMobile: (mo: boolean) => void;
  hienThongBao: (noiDung: string) => void;
  tatThongBao: () => void;
}

export const useGiaoDienStore = create<TrangThaiGiaoDien>()((set) => ({
  moDangNhap: false,
  moLienHe: false,
  moMenuMobile: false,
  ungTuyen: null,
  video: null,
  thongBao: null,
  batDangNhap: () => set({ moDangNhap: true, moMenuMobile: false }),
  tatDangNhap: () => set({ moDangNhap: false }),
  batLienHe: () => set({ moLienHe: true, moMenuMobile: false }),
  tatLienHe: () => set({ moLienHe: false }),
  batUngTuyen: (idViTri) => set({ ungTuyen: idViTri }),
  tatUngTuyen: () => set({ ungTuyen: null }),
  batVideo: (video) => set({ video }),
  tatVideo: () => set({ video: null }),
  datMenuMobile: (mo) => set({ moMenuMobile: mo }),
  hienThongBao: (noiDung) => set({ thongBao: noiDung }),
  tatThongBao: () => set({ thongBao: null }),
}));
