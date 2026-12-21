/** Mật khẩu tạm ngẫu nhiên 16 ký tự dễ đọc (bỏ 0/O, 1/l/I), sinh bằng bộ ngẫu nhiên mật mã của trình duyệt. */
export function matKhauTam(): string {
  const bo = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const tran = Math.floor(2 ** 32 / bo.length) * bo.length;
  const kq: string[] = [];
  const o = new Uint32Array(1);
  while (kq.length < 16) {
    crypto.getRandomValues(o);
    const x = o[0] ?? tran;
    // Bỏ phần dư cuối dải để mọi ký tự có xác suất như nhau.
    if (x < tran) kq.push(bo.charAt(x % bo.length));
  }
  return kq.join("");
}
