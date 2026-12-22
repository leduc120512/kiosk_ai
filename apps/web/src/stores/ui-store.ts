import { create } from "zustand";
import type { Video } from "@kiosk-ai/shared/types";
import type { NguoiQuanTri } from "@/lib/phien-quan-tri";

/** Trạng thái giao diện dùng chung (không phải dữ liệu server). */
interface TrangThaiGiaoDien {
  moDangNhap: boolean;
  /** Trang quản trị cần quay lại sau khi đăng nhập (đang mở dở thì hết phiên), null là Bảng tin. */
  veDangNhap: string | null;
  /** Popup "Nhận tư vấn": mở khi bấm nút liên hệ mà form ở xa (hoặc ở trang khác). */
  moLienHe: boolean;
  moMenuMobile: boolean;
  /** Hộp ứng tuyển: null là đóng, "" là gửi hồ sơ chung, còn lại là id vị trí. */
  ungTuyen: string | null;
  /** Video đang mở trong hộp phát, null là đóng. */
  video: Video | null;
  /** Video đang phát ngay trong trang: `o` là id của chỗ phát (OPhat). Mỗi lúc chỉ một chỗ. */
  phatTai: { o: string; video: Video } | null;
  thongBao: string | null;
  /** Người đang đăng nhập quản trị (header đổi nút Đăng nhập thành Quản trị), null là khách. */
  quanTri: NguoiQuanTri | null;
  datQuanTri: (nguoi: NguoiQuanTri | null) => void;
  batDangNhap: () => void;
  /** Mở hộp đăng nhập, đăng nhập xong vào trang quản trị `ve` (null là Bảng tin). */
  batDangNhapVe: (ve: string | null) => void;
  tatDangNhap: () => void;
  batLienHe: () => void;
  tatLienHe: () => void;
  batUngTuyen: (idViTri: string) => void;
  tatUngTuyen: () => void;
  batVideo: (video: Video) => void;
  tatVideo: () => void;
  batPhatTai: (o: string, video: Video) => void;
  tatPhatTai: () => void;
  datMenuMobile: (mo: boolean) => void;
  hienThongBao: (noiDung: string) => void;
  tatThongBao: () => void;
}

export const useGiaoDienStore = create<TrangThaiGiaoDien>()((set) => ({
  moDangNhap: false,
  veDangNhap: null,
  moLienHe: false,
  moMenuMobile: false,
  ungTuyen: null,
  video: null,
  phatTai: null,
  thongBao: null,
  quanTri: null,
  datQuanTri: (quanTri) => set({ quanTri }),
  batDangNhap: () => set({ moDangNhap: true, veDangNhap: null, moMenuMobile: false }),
  batDangNhapVe: (ve) => set({ moDangNhap: true, veDangNhap: ve, moMenuMobile: false }),
  tatDangNhap: () => set({ moDangNhap: false }),
  batLienHe: () => set({ moLienHe: true, moMenuMobile: false }),
  tatLienHe: () => set({ moLienHe: false }),
  batUngTuyen: (idViTri) => set({ ungTuyen: idViTri }),
  tatUngTuyen: () => set({ ungTuyen: null }),
  batVideo: (video) => set({ video, phatTai: null }),
  tatVideo: () => set({ video: null }),
  batPhatTai: (o, video) => set({ phatTai: { o, video } }),
  tatPhatTai: () => set({ phatTai: null }),
  datMenuMobile: (mo) => set({ moMenuMobile: mo }),
  hienThongBao: (noiDung) => set({ thongBao: noiDung }),
  tatThongBao: () => set({ thongBao: null }),
}));
