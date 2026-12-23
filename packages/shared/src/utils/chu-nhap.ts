/*
 * Chữ nháp hay bị quên trong nội dung trước khi xuất bản. Chỉ cảnh báo, không chặn.
 * Trang chính sách không xét: ở đó [[...]] là cách ghi số liệu chờ chốt, trang tự ẩn khỏi Google tới khi chốt.
 */
const MAU: { ten: string; mau: RegExp }[] = [
  { ten: "(thật)", mau: /\(\s*thật\s*\)/iu },
  { ten: "Điền sau", mau: /điền\s+sau/iu },
  { ten: "TODO", mau: /\bTODO\b/ },
  { ten: "[[", mau: /\[\[/ },
];

/** Các dấu chữ nháp có trong một giá trị bất kỳ (chuỗi, mảng, đối tượng), không trùng. */
export function timChuNhap(giaTri: unknown): string[] {
  const chu = (typeof giaTri === "string" ? giaTri : (JSON.stringify(giaTri) ?? "")).normalize("NFC");
  return MAU.filter((m) => m.mau.test(chu)).map((m) => m.ten);
}
