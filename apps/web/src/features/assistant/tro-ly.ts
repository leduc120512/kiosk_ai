import { CHU_TRO_LY, chuTroLy } from "@kiosk-ai/shared/data";
import { taoTroLyTinh } from "@kiosk-ai/shared/services";
import { useTroLyStore, type TinNhanMoi } from "@/stores";
import type { NhuCauTuVan, TraLoiTroLy } from "@kiosk-ai/shared/types";
import { anSoDienThoai, dienMau, laSoDienThoai, laySite, timSoDienThoai } from "@kiosk-ai/shared/utils";
import type { KemForm } from "@kiosk-ai/shared/types";
import { duLieu } from "@/lib/du-lieu";
import { guiDuLieu } from "@/lib/gui-du-lieu";

/**
 * Hỏi đáp trong khung Trợ lý Kiosk AI. Mọi bước chạy qua store nên đóng khung, đổi trang giữa chừng vẫn nhận được tin.
 * Bộ trả lời là bản tĩnh (dò từ khoá). Có API AI thì thay `taoTroLyTinh` bằng bản gọi API cùng interface TroLy.
 * Chữ lấy bằng `chuTroLy()` trong từng hàm (chữ đã sửa ở quản trị chỉ có lúc chạy), không lấy ở đầu module.
 */
export const troLy = taoTroLyTinh(duLieu);

/** Hỏi đủ chừng này câu mà chưa để lại số thì trợ lý mời một lần. */
const SO_CAU_TRUOC_KHI_MOI = 3;

const cho = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Thời gian "đang suy nghĩ" trước khi hiện câu trả lời: 0,6 đến 1,2 giây, câu dài thì lâu hơn chút. */
const thoiGianNghi = (t: TraLoiTroLy) => {
  const doDai = [...t.doan, ...(t.danhSach ?? []), t.ket ?? ""].join(" ").length;
  return Math.min(1200, Math.max(600, 450 + doDai * 2));
};

/**
 * "Cần tư vấn về" chọn sẵn: theo chủ đề truyền vào, không có thì theo chủ đề trợ lý vừa nói gần nhất.
 * Đọc thẳng CHU_TRO_LY (không qua chuTroLy): đây là giá trị của ô chọn, phải khớp NHU_CAU_TU_VAN.
 */
function nhuCauTheoChuDe(chuDe?: string): NhuCauTuVan {
  const chuDeGan = chuDe ?? useTroLyStore.getState().tinNhan.findLast((t) => t.chuDe)?.chuDe;
  return (chuDeGan ? CHU_TRO_LY.nhuCauTheoChuDe[chuDeGan] : undefined) ?? CHU_TRO_LY.nhuCauMacDinh;
}

/** Đã để lại số rồi: nhắc lại chuyên viên đang phụ trách thay vì mở form lần nữa. */
function tinDaCoSo(): string | null {
  const { lienHe } = useTroLyStore.getState();
  const { form: CHU_FORM, chuyenVien: CV } = chuTroLy();
  return lienHe ? dienMau(CHU_FORM.daCoSo, { tenGoi: CV.tenGoi, so: anSoDienThoai(lienHe.soDienThoai) }) : null;
}

/** Tin trợ lý kèm form để lại số (hoặc lời nhắc nếu khách đã để lại số). */
function tinFormSo(loiMo: string, chuDe?: string, soGoiY?: string): TinNhanMoi {
  const daCo = tinDaCoSo();
  if (daCo && !soGoiY) return { vaiTro: "tro-ly", doan: [daCo] };
  return { vaiTro: "tro-ly", doan: [loiMo], chuDe, form: { nhuCau: nhuCauTheoChuDe(chuDe), soGoiY } };
}

/** Câu trả lời của bộ trả lời thành tin nhắn: câu muốn được gọi lại thì gắn form. */
function tinTuTraLoi(traLoi: TraLoiTroLy): TinNhanMoi {
  if (!traLoi.moFormSo) return { ...traLoi, vaiTro: "tro-ly" };
  const daCo = tinDaCoSo();
  if (daCo) return { ...traLoi, vaiTro: "tro-ly", doan: [daCo] };
  return { ...traLoi, vaiTro: "tro-ly", form: { nhuCau: nhuCauTheoChuDe(traLoi.chuDe) } };
}

/**
 * Một lượt hỏi đáp: hiện câu của khách, dấu ba chấm, rồi câu trả lời. Khách bấm "Bắt đầu lại" giữa chừng thì bỏ câu trả lời.
 * `demCau`: câu hỏi thật (gõ hoặc chọn gợi ý), tính vào số câu để mời để lại số.
 */
async function luotHoiDap(cauHoi: string, traLoi: () => Promise<TinNhanMoi>, demCau: boolean) {
  const s = useTroLyStore.getState();
  if (s.dangTraLoi) return;
  const phien = s.phien;
  if (demCau) s.themCauHoi(cauHoi);
  else s.themTin({ vaiTro: "nguoi-dung", doan: [cauHoi] });
  s.datDangTraLoi(true);
  const batDau = performance.now();
  const tin = await traLoi();
  const conCho = thoiGianNghi(tin) - (performance.now() - batDau);
  if (conCho > 0) await cho(conCho);

  const sau = useTroLyStore.getState();
  if (sau.phien !== phien) return;
  sau.themTin(tin);
  sau.datDangTraLoi(false);

  // Hỏi vài câu liền mà chưa để lại số: mời một lần, có nút mở form. Gợi ý của câu trả lời vẫn giữ.
  if (!tin.form && !sau.daMoi && !sau.lienHe && sau.soCauHoi >= SO_CAU_TRUOC_KHI_MOI) {
    const c = chuTroLy();
    sau.danhDauDaMoi();
    sau.themTin({
      vaiTro: "tro-ly",
      doan: [c.form.moiTuDong],
      hanhDong: [{ kieu: "lien-he", nhan: c.traLoi.deLaiSo }],
      goiY: tin.goiY,
      chuDe: tin.chuDe,
    });
  }
}

/** Gửi một câu hỏi. Câu có số điện thoại thì không hỏi bộ trả lời mà mời gửi số đó luôn (form điền sẵn). */
export function guiCauHoi(cauHoi: string) {
  const q = cauHoi.trim();
  if (!q) return;
  const so = timSoDienThoai(q);
  void luotHoiDap(
    q,
    async () => {
      const c = chuTroLy();
      if (so) return tinFormSo(dienMau(c.form.thaySo, { so }), undefined, so);
      try {
        return tinTuTraLoi(await troLy.traLoi(q));
      } catch {
        return { vaiTro: "tro-ly", doan: [c.giaoDien.loi], hanhDong: [{ kieu: "lien-he", nhan: c.traLoi.deLaiSo }] };
      }
    },
    true,
  );
}

/** Bấm nút "Để lại số điện thoại", "Nhận báo giá"... trong câu trả lời: mở form ngay trong khung chat. */
export function moFormSo(nhan: string, chuDe?: string) {
  void luotHoiDap(nhan, async () => tinFormSo(chuTroLy().form.moDau, chuDe), false);
}

export interface DuLieuFormSo {
  soDienThoai: string;
  hoTen: string;
  nhuCau: NhuCauTuVan;
}

/**
 * Gửi số khách để lại, qua đúng đường của form liên hệ: kiemTraYeuCauTuVan rồi guiDuLieu.guiYeuCauTuVan
 * (về backend, kèm `kem`: ô đồng ý, ô bẫy, trang đang xem). Lần gửi đầu: chuyển sang chuyên viên.
 * Trả về câu báo lỗi để hiện dưới ô, gửi được thì null.
 */
export async function guiSoDienThoai(idTin: string, du: DuLieuFormSo, kem: KemForm): Promise<string | null> {
  const { form: CHU_FORM } = chuTroLy();
  const so = du.soDienThoai.replace(/[\s.-]/g, "");
  if (!so) return CHU_FORM.loiThieuSo;
  if (!laSoDienThoai(so)) return CHU_FORM.loiSaiSo;

  const s = useTroLyStore.getState();
  const hoTen = du.hoTen.trim();
  const cauHoi = s.tinNhan.findLast((t) => t.vaiTro === "nguoi-dung")?.doan.join(" ") ?? "";
  const { kiemTraYeuCauTuVan } = await import("@kiosk-ai/shared/schema");
  const kt = kiemTraYeuCauTuVan({
    hoTen: hoTen || CHU_FORM.tenMacDinh,
    soDienThoai: so,
    nhuCau: du.nhuCau,
    // Câu hỏi dài thì cắt bớt để không vượt giới hạn ô nhu cầu.
    moTa: dienMau(CHU_FORM.moTa, { cauHoi: cauHoi.slice(0, 1000) }),
    dongY: kem.dongY,
  });
  if (!kt.hopLe) return CHU_FORM.loiChung;

  const phien = s.phien;
  try {
    const kq = await guiDuLieu.guiYeuCauTuVan(kt.duLieu, kem);
    if (!kq.daNhan) return CHU_FORM.loiGui;
  } catch {
    return CHU_FORM.loiGui;
  }

  const sau = useTroLyStore.getState();
  if (sau.phien !== phien) return null;
  const soAn = anSoDienThoai(so);
  const daChuyenTruoc = Boolean(sau.lienHe);
  sau.danhDauDaGui(idTin, soAn);
  sau.chuyenChuyenVien({ soDienThoai: so, hoTen });
  if (!daChuyenTruoc) void chuyenVienNhan(phien, soAn, hoTen);
  return null;
}

/**
 * Chuyển cho chuyên viên: dòng hệ thống, chuyên viên "đang soạn tin", rồi MỘT tin hẹn gọi lại trong giờ hành chính.
 * Web chưa có chat người thật nên không giả vờ trò chuyện tiếp, không hứa số phút.
 * Giờ gọi lại là giờ làm việc trong thông tin chung đang dùng (`laySite()`), không phải bản trong code.
 */
async function chuyenVienNhan(phien: number, soAn: string, hoTen: string) {
  const { chuyenVien: CV } = chuTroLy();
  const conPhien = () => useTroLyStore.getState().phien === phien;
  useTroLyStore.getState().themTin({ vaiTro: "he-thong", doan: [dienMau(CV.daChuyen, { hoTen: CV.hoTen })] });
  await cho(600);
  if (!conPhien()) return;
  useTroLyStore.getState().datChuyenVienSoan(true);
  await cho(1800);
  if (!conPhien()) return;

  const tenGoi = hoTen.split(/\s+/).at(-1);
  const s = useTroLyStore.getState();
  s.themTin({
    vaiTro: "chuyen-vien",
    doan: [
      dienMau(CV.tinNhan.chao, { xung: tenGoi ? dienMau(CV.xungTen, { ten: tenGoi }) : CV.xung, tenGoi: CV.tenGoi }),
      dienMau(CV.tinNhan.daNhan, { so: soAn, xungNgan: CV.xung }),
    ],
    danhSach: [...laySite().lienHe.gioLamViec],
    ket: dienMau(CV.tinNhan.ket, { xungNgan: CV.xung }),
    goiY: CV.goiY,
  });
  s.datChuyenVienSoan(false);
}
