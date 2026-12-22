import type { ChuWeb } from "@/lib/kieu";
import { NHAN_THEO_CHO } from "./nhan-theo-cho";
import { tenPhan } from "./ten-phan";

/** Nhãn cho chữ trong dữ liệu trợ lý AI (nhãn gốc là đường dẫn trong dữ liệu, ví dụ "form.nhanTen", "loiChao[0]"). */
const NHAN_TRO_LY: Record<string, string> = {
  chuyenVien: "Trợ lý: chuyên viên",
  form: "Trợ lý: form để lại số",
  giaoDien: "Trợ lý: giao diện",
  goiY: "Trợ lý: câu gợi ý",
  loiChao: "Trợ lý: lời chào",
  nhuCauTheoChuDe: "Trợ lý: nhu cầu theo chủ đề",
  nhuCauMacDinh: "Trợ lý: nhu cầu mặc định",
  traLoi: "Trợ lý: câu trả lời",
  tuKhoa: "Trợ lý: từ khoá nhận biết",
};

/** Nhãn bản kê đặt theo thẻ HTML, không nói được chữ nằm ở đâu. */
const CHUNG_CHUNG = /^(Chữ trên trang|Chữ|Chữ đậm|Chữ nghiêng|Nhãn|Nội dung|Đoạn văn)$/;

/**
 * Nhãn của ô chữ theo đúng chỗ nó hiện trên web. Thứ tự: bảng nhãn theo chỗ, nhóm của trợ lý, rồi nhãn bản kê viết lại cho dễ hiểu
 * (bỏ tên biến trong ngoặc, "section" thành "phần"). `stt`: số thứ tự ô, dùng khi nhãn bản kê quá chung.
 */
export function nhanO(o: Pick<ChuWeb, "nhan" | "goc" | "tep" | "section">, stt: number): string {
  const rieng = NHAN_THEO_CHO[o.tep]?.[o.goc];
  if (rieng) return rieng;
  const dau = /^([a-z][A-Za-z]*)(?:[.[]|$)/.exec(o.nhan)?.[1];
  if (dau && NHAN_TRO_LY[dau]) return NHAN_TRO_LY[dau];
  const nhan = o.nhan
    .replace(/\s*\((?:[a-z]\w*|H[1-6])\)$/, "")
    .replace("Tiêu đề section", "Tiêu đề phần");
  return CHUNG_CHUNG.test(nhan) ? `${tenPhan(o.tep, o.section) ?? "Chữ"}: dòng ${stt}` : nhan;
}
