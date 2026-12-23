/** Bỏ dấu, chữ thường: gõ "ky su" vẫn tìm ra "Kỹ sư". */
export const boDau = (v: string) => v.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

/** Đoạn chữ có đủ mọi từ trong từ khoá không. Không phân biệt dấu, hoa thường và thứ tự từ; từ khoá trống thì luôn khớp. */
export function khopTuKhoa(chu: string, tuKhoa: string): boolean {
  const c = boDau(chu);
  return boDau(tuKhoa)
    .split(/\s+/)
    .every((t) => c.includes(t));
}

/** Cắt chữ thành các đoạn, đánh dấu đoạn khớp từ khoá (không phân biệt dấu, hoa thường) để tô sáng. Ghép lại đúng bằng chữ gốc (NFC). */
export function tachKhop(chu: string, tuKhoa: string): { chu: string; khop: boolean }[] {
  const kyTu = [...chu.normalize("NFC")];
  const tim = boDau(tuKhoa.trim());
  if (!tim) return [{ chu: kyTu.join(""), khop: false }];
  // Bỏ dấu từng ký tự; `viTri[i]`: ký tự gốc ứng với chỗ thứ i của chuỗi không dấu.
  let khongDau = "";
  const viTri: number[] = [];
  kyTu.forEach((k, i) => {
    const b = boDau(k);
    khongDau += b;
    for (let j = 0; j < b.length; j++) viTri.push(i);
  });
  const ra: { chu: string; khop: boolean }[] = [];
  let xong = 0;
  for (let o = khongDau.indexOf(tim); o >= 0; o = khongDau.indexOf(tim, o + tim.length)) {
    const dau = viTri[o] ?? 0;
    const cuoi = (viTri[o + tim.length - 1] ?? dau) + 1;
    if (dau > xong) ra.push({ chu: kyTu.slice(xong, dau).join(""), khop: false });
    ra.push({ chu: kyTu.slice(Math.max(dau, xong), cuoi).join(""), khop: true });
    xong = cuoi;
  }
  if (xong < kyTu.length) ra.push({ chu: kyTu.slice(xong).join(""), khop: false });
  return ra;
}
