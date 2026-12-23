import type { ChinhSach, KhoiChinhSach, ThongTinLienHe } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";

/** Chỗ kênh liên hệ chưa chốt trong nội dung chính sách: [[Điền sau]]. Các [[...]] khác (số ngày, tỷ lệ) giữ nguyên, tô vàng như cũ. */
const CHU_TAM = /\[\[\s*(?:điền sau|todo|\.{3}|…)\s*\]\]/giu;
/** Trong các mẫu dưới, § đứng thay cho chữ tạm. */
const CHI_TAM = /^\s*(?:(?:email|hotline|zalo)\s*:?\s*)?§\s*$/iu;

const coHoa = (goc: string, moi: string) => (/^\p{Lu}/u.test(goc) ? moi.charAt(0).toUpperCase() + moi.slice(1) : moi);

/** Điền hotline, email, Zalo đang dùng vào một câu; kênh nào chưa có thì đổi câu sang "form liên hệ". Cả câu chỉ có chữ tạm thì trả rỗng. */
function dienCau(cau: string, { hotline, email, zalo }: ThongTinLienHe): string {
  let s = cau.replace(CHU_TAM, "§");
  if (email) s = s.replace(/(email(?: tới)?) §/giu, (_, t: string) => `${t} ${email}`);
  if (hotline) s = s.replace(/(hotline) §/giu, (_, t: string) => `${t} ${hotline}`);
  if (zalo) s = s.replace(/(zalo) §/giu, (_, t: string) => `${t} ${zalo}`);
  if (CHI_TAM.test(s)) return "";
  const form = "{#lien-he|" + chu("form liên hệ") + "}";
  const guiForm = (_: string, dongTu: string) => coHoa(dongTu, chu("gửi {form}", { form }));
  s = s
    // Cả hai kênh cùng thiếu, rồi tới thiếu một trong hai.
    .replace(/(?:email|hotline|zalo) §(?:,| hoặc| và) (?:email|hotline|zalo) §/giu, form)
    .replace(/(?:email|hotline|zalo) §(?:,| hoặc| và) /giu, "")
    .replace(/(?:,| hoặc| và) (?:email|hotline|zalo) §/giu, "")
    .replace(/(viết|gửi) email tới §/giu, guiForm)
    .replace(/tới (?:email|hotline|zalo) §/giu, chu("qua {form}", { form }))
    .replace(/(gọi) hotline §/giu, guiForm);
  // Câu nhắc hotline mà không kèm số ("Gọi hotline khi khẩn cấp").
  if (!hotline) s = s.replace(/(gọi) hotline/giu, guiForm);
  return s.replace(/(?:email|hotline|zalo) §/giu, form).replaceAll("§", chu("đang cập nhật"));
}

function dienSau<T>(o: T, lienHe: ThongTinLienHe): T {
  if (typeof o === "string") return dienCau(o, lienHe) as T;
  if (Array.isArray(o)) return o.map((x: unknown) => dienSau(x, lienHe)) as T;
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, dienSau(v, lienHe)])) as T;
  return o;
}

/** Thẻ kênh hỗ trợ còn chữ tạm thì lấy số, email đang dùng; vẫn chưa có thì để rỗng (`mucCoNoiDung` sẽ ẩn thẻ đó). */
const dienKenh = (b: KhoiChinhSach, lienHe: ThongTinLienHe): KhoiChinhSach =>
  b.kieu === "kenh-ho-tro" ? { ...b, ds: b.ds.map((m) => (dienCau(m.giaTri, lienHe) ? m : { ...m, giaTri: lienHe[m.kenh] })) } : b;

/**
 * Trang chính sách với thông tin liên hệ đang dùng (`layLienHe()`): điền kênh đã có, ẩn hoặc đổi câu với kênh chưa có.
 * Chỉ dùng lúc vẽ; nội dung gốc trong MongoDB không đổi, nên điền hotline ở Thông tin & SEO là các trang này tự có số.
 */
export const dienLienHe = (t: ChinhSach, lienHe: ThongTinLienHe): ChinhSach =>
  dienSau({ ...t, muc: t.muc.map((m) => ({ ...m, khoi: m.khoi.map((b) => dienKenh(b, lienHe)) })) }, lienHe);
