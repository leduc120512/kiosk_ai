import { NHU_CAU_TU_VAN, type NhuCauTuVan, type YeuCauTuVan } from "../types";

const MAU_SDT = /^(\+?84|0)\d{8,10}$/;
const MAU_EMAIL = /^\S+@\S+\.\S+$/;

export const laSoDienThoai = (v: string): boolean => MAU_SDT.test(v.replace(/\s/g, ""));
export const laEmail = (v: string): boolean => MAU_EMAIL.test(v.trim());

const laNhuCau = (v: unknown): v is NhuCauTuVan =>
  typeof v === "string" && (NHU_CAU_TU_VAN as readonly string[]).includes(v);

export type KetQuaKiemTra<T> = { hopLe: true; duLieu: T } | { hopLe: false; loi: string };

/** Kiểm form liên hệ, dùng chung ở client (báo lỗi) và route API (chặn thật). */
export function kiemTraYeuCauTuVan(dauVao: unknown): KetQuaKiemTra<YeuCauTuVan> {
  if (typeof dauVao !== "object" || dauVao === null) return { hopLe: false, loi: "Dữ liệu không hợp lệ." };
  const d = dauVao as Record<string, unknown>;
  const hoTen = typeof d.hoTen === "string" ? d.hoTen.trim() : "";
  const soDienThoai = typeof d.soDienThoai === "string" ? d.soDienThoai.replace(/\s/g, "") : "";
  if (!hoTen) return { hopLe: false, loi: "Bạn nhập họ và tên giúp mình." };
  if (!laSoDienThoai(soDienThoai)) return { hopLe: false, loi: "Số điện thoại chưa đúng, ví dụ 0912 345 678." };
  if (!laNhuCau(d.nhuCau)) return { hopLe: false, loi: "Bạn chọn nhu cầu quan tâm." };
  return {
    hopLe: true,
    duLieu: {
      hoTen,
      soDienThoai,
      nhuCau: d.nhuCau,
      congTy: typeof d.congTy === "string" ? d.congTy.trim() : undefined,
      moTa: typeof d.moTa === "string" ? d.moTa.trim() : undefined,
    },
  };
}
