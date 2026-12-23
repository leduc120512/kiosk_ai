import type {
  BaiViet,
  ChinhSach,
  DuLieuChung,
  DuLieuTrangChu,
  GiaiPhap,
  KetQuaGui,
  KetQuaGuiTuVan,
  KemForm,
  ViTriTuyenDung,
} from "../types";
import { O_BAY, O_MO_FORM } from "../utils/chong-spam";
import { TIEN_TO_KHO_VIDEO } from "../utils/giai-phap";
import { TIEN_TO_KHO_ANH } from "../utils/website";
import type { NguonDuLieu } from "./nguon-du-lieu";

/** Envelope của backend, cùng quy ước với ERP: { data } hoặc { error }. */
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
  /** Gốc cổng công khai của backend, vd "https://api.<domain-kiosk>/website/cong", không có "/" cuối. */
  urlGoc: string;
  tuyChonMacDinh?: TuyChonFetch;
}

/** Trường kèm theo thân gửi đi: tên ô bẫy, ô mốc mở form theo đúng tên backend kiểm (utils/chong-spam). */
function truongKem(kem: KemForm | undefined): Record<string, string | number | boolean> {
  const ra: Record<string, string | number | boolean> = {};
  if (!kem) return ra;
  if (kem.nguon) ra.nguon = kem.nguon;
  if (kem.trang) ra.trang = kem.trang;
  if (kem.dongY !== undefined) ra.dongY = kem.dongY;
  if (kem.moLuc) ra[O_MO_FORM] = kem.moLuc;
  if (kem.bay) ra[O_BAY] = kem.bay;
  return ra;
}

/**
 * Địa chỉ thật của ảnh, video tải lên: `/kho-anh/x.webp` thành `<urlGoc>/anh/x.webp`, `/kho-video/x.mp4` thành `<urlGoc>/video/x.mp4`
 * (backend phát ở cổng công khai).
 * Chuỗi khác giữ nguyên.
 */
export function diaChiAnh(urlGoc: string, duong: string): string {
  if (duong.startsWith(TIEN_TO_KHO_VIDEO)) return `${urlGoc}/video/${duong.slice(TIEN_TO_KHO_VIDEO.length)}`;
  return duong.startsWith(TIEN_TO_KHO_ANH) ? `${urlGoc}/anh/${duong.slice(TIEN_TO_KHO_ANH.length)}` : duong;
}

/** Nguồn dữ liệu của web: đọc, gửi qua cổng công khai /website/cong của apps/api. */
export function taoNguonApi({ urlGoc, tuyChonMacDinh }: CauHinhNguonApi): NguonDuLieu {
  // Mọi chuỗi là đường dẫn ảnh tải lên (ở bất kỳ ô nào: ảnh bài viết, ảnh giải pháp, chữ...) đổi sang địa chỉ thật ngay lúc đọc JSON,
  // nên component không phải biết ảnh nằm ở đâu.
  const hoiSinh = (_k: string, v: unknown): unknown => (typeof v === "string" ? diaChiAnh(urlGoc, v) : v);

  async function goi<T>(duongDan: string, tuyChon?: TuyChonFetch): Promise<T> {
    const res = await fetch(`${urlGoc}${duongDan}`, {
      ...tuyChonMacDinh,
      ...tuyChon,
      // FormData (kèm tệp): để trình duyệt tự đặt Content-Type có boundary.
      headers: { ...(tuyChon?.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...tuyChon?.headers },
    });
    const body: unknown = await res
      .text()
      .then((chu) => JSON.parse(chu, hoiSinh) as unknown)
      .catch(() => null);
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
    layDuLieuChung: () => goi<DuLieuChung>("/chung"),
    guiYeuCauTuVan: (yeuCau, kem) =>
      goi<KetQuaGuiTuVan>("/lien-he", { method: "POST", body: JSON.stringify({ ...yeuCau, ...truongKem(kem) }), cache: "no-store" }),
    dangKyNhanTin: (email, kem) =>
      goi<KetQuaGui>("/nhan-tin", { method: "POST", body: JSON.stringify({ email, ...truongKem(kem) }), cache: "no-store" }),
    guiHoSoUngTuyen: (hoSo, kem) => {
      // Phần chữ trước, tệp CV cuối cùng: backend đọc lần lượt, gặp tệp là đã có đủ thông tin để kiểm.
      const form = new FormData();
      for (const [khoa, giaTri] of Object.entries({ ...truongKem(kem), ...hoSo }))
        if (khoa !== "cv" && giaTri !== undefined && giaTri !== "") form.append(khoa, String(giaTri));
      if (hoSo.cv) form.append("cv", hoSo.cv);
      return goi<KetQuaGui>("/tuyen-dung/ho-so", { method: "POST", body: form, cache: "no-store" });
    },
    demLuotXem: async (slug) => {
      await goi<unknown>(`/tin-tuc/${encodeURIComponent(slug)}/xem`, { method: "POST", body: "{}", cache: "no-store" });
    },
  };
}
