/** Bỏ dấu, chữ thường: gõ "ky su" vẫn tìm ra "Kỹ sư". */
export const boDau = (v: string) => v.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

/** Đoạn chữ có đủ mọi từ trong từ khoá không. Không phân biệt dấu, hoa thường và thứ tự từ; từ khoá trống thì luôn khớp. */
export function khopTuKhoa(chu: string, tuKhoa: string): boolean {
  const c = boDau(chu);
  return boDau(tuKhoa)
    .split(/\s+/)
    .every((t) => c.includes(t));
}
