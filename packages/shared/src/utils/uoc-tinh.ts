export interface DauVaoUocTinh {
  cauHoiMoiNgay: number;
  phutMoiCau: number;
  /** 0 đến 100. */
  tyLeAiTraLoi: number;
}

export interface KetQuaUocTinh {
  gioMoiThang: number;
  soNhanSuTuongDuong: number;
}

const NGAY_LAM_MOI_THANG = 22;
const GIO_MOT_NHAN_SU_MOI_THANG = 176;

/** Ước tính giờ làm tiết kiệm mỗi tháng. Logic thuần để web và mobile dùng chung. */
export function uocTinhTietKiem({ cauHoiMoiNgay, phutMoiCau, tyLeAiTraLoi }: DauVaoUocTinh): KetQuaUocTinh {
  const gioMoiThang = Math.round((cauHoiMoiNgay * phutMoiCau * (tyLeAiTraLoi / 100) * NGAY_LAM_MOI_THANG) / 60);
  return { gioMoiThang, soNhanSuTuongDuong: Math.round((gioMoiThang / GIO_MOT_NHAN_SU_MOI_THANG) * 10) / 10 };
}
