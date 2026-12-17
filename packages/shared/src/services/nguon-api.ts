import type {
  BaiViet,
  ChinhSach,
  DuLieuTrangChu,
  GiaiPhap,
  KetQuaGui,
  KetQuaGuiTuVan,
  ViTriTuyenDung,
} from "../types";
import type { NguonDuLieu } from "./nguon-du-lieu";

/** Envelope backend dự kiến, cùng quy ước với ERP: { data } hoặc { error }. */
interface PhanHoiThanhCong<T> {
  data: T;
}
interface PhanHoiLoi {
  error: { code: string; message: string };
}

export class LoiApi extends Error {
  constructor(
    public readonly ma: string,
    message: string,
    public readonly trangThai: number,
  ) {
    super(message);
  }
}

/**
 * Tuỳ chọn thêm vào mỗi lần fetch. Web (Next) truyền { next: { revalidate } }
 * để ISR, mobile thì bỏ trống. Kiểu để mở vì Next mở rộng RequestInit.
 */
export type TuyChonFetch = RequestInit & Record<string, unknown>;

export interface CauHinhNguonApi {
  /** vd "https://api.<domain-kiosk>/v1", không có "/" cuối. */
  urlGoc: string;
  tuyChonMacDinh?: TuyChonFetch;
}

/** Nguồn dữ liệu từ backend. Khung sẵn, bật khi có backend (NEXT_PUBLIC_NGUON_DU_LIEU=api). */
export function taoNguonApi({ urlGoc, tuyChonMacDinh }: CauHinhNguonApi): NguonDuLieu {
  async function goi<T>(duongDan: string, tuyChon?: TuyChonFetch): Promise<T> {
    const res = await fetch(`${urlGoc}${duongDan}`, {
      ...tuyChonMacDinh,
      ...tuyChon,
      // FormData (kèm tệp): để trình duyệt tự đặt Content-Type có boundary.
      headers: { ...(tuyChon?.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...tuyChon?.headers },
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const loi = (body as PhanHoiLoi | null)?.error;
      throw new LoiApi(loi?.code ?? "LOI_KHONG_XAC_DINH", loi?.message ?? res.statusText, res.status);
    }
    return (body as PhanHoiThanhCong<T>).data;
  }

  async function goiHoacNull<T>(duongDan: string): Promise<T | null> {
    try {
      return await goi<T>(duongDan);
    } catch (err: unknown) {
      if (err instanceof LoiApi && err.trangThai === 404) return null;
      throw err;
    }
  }

  return {
    layTrangChu: () => goi<DuLieuTrangChu>("/trang-chu"),
    layDanhSachGiaiPhap: () => goi<GiaiPhap[]>("/giai-phap"),
    layGiaiPhap: (slug) => goiHoacNull<GiaiPhap>(`/giai-phap/${encodeURIComponent(slug)}`),
    layDanhSachBaiViet: () => goi<BaiViet[]>("/tin-tuc"),
    layBaiViet: (slug) => goiHoacNull<BaiViet>(`/tin-tuc/${encodeURIComponent(slug)}`),
    layDanhSachChinhSach: () => goi<ChinhSach[]>("/chinh-sach"),
    layChinhSach: (slug) => goiHoacNull<ChinhSach>(`/chinh-sach/${encodeURIComponent(slug)}`),
    layViTriTuyenDung: () => goi<ViTriTuyenDung[]>("/tuyen-dung"),
    guiYeuCauTuVan: (yeuCau) =>
      goi<KetQuaGuiTuVan>("/lien-he", { method: "POST", body: JSON.stringify(yeuCau), cache: "no-store" }),
    dangKyNhanTin: (email) =>
      goi<KetQuaGui>("/nhan-tin", { method: "POST", body: JSON.stringify({ email }), cache: "no-store" }),
    guiHoSoUngTuyen: (hoSo) => {
      const form = new FormData();
      for (const [khoa, giaTri] of Object.entries(hoSo)) if (giaTri) form.append(khoa, giaTri);
      return goi<KetQuaGui>("/tuyen-dung/ho-so", { method: "POST", body: form, cache: "no-store" });
    },
  };
}
