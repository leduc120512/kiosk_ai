import { create } from "zustand";
import { chuTroLy } from "@kiosk-ai/shared/data";
import type { LienHeTroLy, TinNhanTroLy } from "@kiosk-ai/shared/types";

let dem = 0;
const taoId = () => `tn-${++dem}`;
const tinNhanMoDau = (): TinNhanTroLy[] => chuTroLy().loiChao.map((t) => ({ ...t, id: taoId(), vaiTro: "tro-ly" }));

export type TinNhanMoi = Omit<TinNhanTroLy, "id">;

/**
 * Trợ lý Kiosk AI: đóng mở, cuộc trò chuyện, số điện thoại khách để lại và chuyên viên phụ trách.
 * Store sống suốt phiên (gắn ở layout) nên đổi trang vẫn giữ. Nút làm mới xoá hết, kể cả trạng thái chuyển chuyên viên.
 */
interface TrangThaiTroLy {
  mo: boolean;
  /** Đã mở lần nào chưa: chưa mở thì chưa dựng khung chat. */
  daMo: boolean;
  /** Đang chờ câu trả lời của trợ lý: hiện dấu ba chấm, chặn gửi thêm. */
  dangTraLoi: boolean;
  /** Chuyên viên đang soạn tin (sau khi khách gửi số). */
  chuyenVienSoan: boolean;
  tinNhan: TinNhanTroLy[];
  /** Khách đã để lại số: khung chat chuyển sang chuyên viên. null là chưa. */
  lienHe: LienHeTroLy | null;
  /** Số câu khách đã hỏi trợ lý, để mời để lại số một lần sau vài câu. */
  soCauHoi: number;
  /** Đã mời để lại số (hoặc khách đã tự mở form): không mời nữa. */
  daMoi: boolean;
  /** Tăng mỗi lần làm mới: câu trả lời về muộn của phiên cũ thì bỏ. */
  phien: number;
  bat: () => void;
  tat: () => void;
  doi: () => void;
  /** Thêm một tin. Tin có form để lại số thì form cũ chưa gửi được gỡ, chỉ giữ một form đang mở. */
  themTin: (tin: TinNhanMoi) => void;
  /** Thêm câu hỏi của khách, đếm số câu. */
  themCauHoi: (noiDung: string) => void;
  datDangTraLoi: (dang: boolean) => void;
  datChuyenVienSoan: (dang: boolean) => void;
  /** Form trong tin `id` đã gửi xong: ghi số đã che để hiện trạng thái đã gửi. */
  danhDauDaGui: (id: string, soDaAn: string) => void;
  /** Lưu số khách để lại, chuyển sang chuyên viên. */
  chuyenChuyenVien: (lienHe: LienHeTroLy) => void;
  danhDauDaMoi: () => void;
  /** Xoá cuộc trò chuyện, quay về các tin nhắn hướng dẫn, bỏ trạng thái chuyển chuyên viên. */
  lamMoi: () => void;
}

export const useTroLyStore = create<TrangThaiTroLy>()((set) => ({
  mo: false,
  daMo: false,
  dangTraLoi: false,
  chuyenVienSoan: false,
  tinNhan: tinNhanMoDau(),
  lienHe: null,
  soCauHoi: 0,
  daMoi: false,
  phien: 0,
  bat: () => set({ mo: true, daMo: true }),
  tat: () => set({ mo: false }),
  doi: () => set((s) => ({ mo: !s.mo, daMo: true })),
  themTin: (tin) =>
    set((s) => {
      const cu = tin.form ? s.tinNhan.map((t) => (t.form && !t.form.daGui ? { ...t, form: undefined } : t)) : s.tinNhan;
      return { tinNhan: [...cu, { ...tin, id: taoId() }], daMoi: s.daMoi || Boolean(tin.form) };
    }),
  themCauHoi: (noiDung) =>
    set((s) => ({ tinNhan: [...s.tinNhan, { id: taoId(), vaiTro: "nguoi-dung", doan: [noiDung] }], soCauHoi: s.soCauHoi + 1 })),
  datDangTraLoi: (dang) => set({ dangTraLoi: dang }),
  datChuyenVienSoan: (dang) => set({ chuyenVienSoan: dang }),
  danhDauDaGui: (id, soDaAn) =>
    set((s) => ({ tinNhan: s.tinNhan.map((t) => (t.id === id && t.form ? { ...t, form: { ...t.form, daGui: soDaAn } } : t)) })),
  chuyenChuyenVien: (lienHe) => set({ lienHe }),
  danhDauDaMoi: () => set({ daMoi: true }),
  lamMoi: () =>
    set((s) => ({
      tinNhan: tinNhanMoDau(),
      dangTraLoi: false,
      chuyenVienSoan: false,
      lienHe: null,
      soCauHoi: 0,
      daMoi: false,
      phien: s.phien + 1,
    })),
}));
