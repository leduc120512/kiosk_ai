import { randomBytes, randomInt, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { badRequest } from "../../lib/http.js";

/*
 * Băm mật khẩu bằng scrypt có sẵn trong Node (không thêm thư viện gốc C). Thông số theo khuyến nghị OWASP:
 * N = 2^15, r = 8, p = 3 (32 MiB bộ nhớ mỗi lần băm). Chuỗi lưu ghi kèm thông số để sau tăng được mà mật khẩu cũ vẫn kiểm được:
 * `scrypt$<log2 N>$<r>$<p>$<muối base64>$<băm base64>`.
 */

const LOG_N = 15;
const R = 8;
const P = 3;
const DO_DAI = 32;

function bam(matKhau: string, muoi: Buffer, logN: number, r: number, p: number): Promise<Buffer> {
  const tuyChon: ScryptOptions = { N: 2 ** logN, r, p, maxmem: 256 * 2 ** logN * r };
  return new Promise((ok, loi) => scrypt(matKhau.normalize("NFC"), muoi, DO_DAI, tuyChon, (e, kq) => (e ? loi(e) : ok(kq))));
}

export async function bamMatKhau(matKhau: string): Promise<string> {
  const muoi = randomBytes(16);
  const kq = await bam(matKhau, muoi, LOG_N, R, P);
  return ["scrypt", LOG_N, R, P, muoi.toString("base64"), kq.toString("base64")].join("$");
}

export async function dungMatKhau(matKhau: string, daLuu: string): Promise<boolean> {
  const [loai, logN, r, p, muoi, ketQua] = daLuu.split("$");
  const [n, rr, pp] = [Number(logN), Number(r), Number(p)];
  if (loai !== "scrypt" || !muoi || !ketQua || ![n, rr, pp].every((x) => Number.isInteger(x) && x > 0 && x <= 20)) return false;
  const can = Buffer.from(ketQua, "base64");
  const thu = await bam(matKhau, Buffer.from(muoi, "base64"), n, rr, pp);
  return thu.length === can.length && timingSafeEqual(thu, can);
}

/** Bản băm giả: tài khoản không có thì vẫn băm một lần, để thời gian trả lời không lộ tên đăng nhập nào có thật. */
let bamGia: Promise<string> | null = null;
export async function kiemGia(matKhau: string): Promise<void> {
  bamGia ??= bamMatKhau(randomBytes(12).toString("hex"));
  await dungMatKhau(matKhau, await bamGia);
}

export const MAT_KHAU_TOI_THIEU = 10;
export const MAT_KHAU_TOI_DA = 200;

/** Luật mật khẩu mới (theo NIST: đủ dài, không giống tên đăng nhập; không bắt ghép ký tự đặc biệt). Sai thì ném lỗi 400. */
export function kiemMatKhauMoi(matKhau: string, taiKhoan: string): void {
  if (matKhau.length < MAT_KHAU_TOI_THIEU) throw badRequest(`Mật khẩu cần ít nhất ${MAT_KHAU_TOI_THIEU} ký tự.`);
  if (matKhau.length > MAT_KHAU_TOI_DA) throw badRequest(`Mật khẩu dài tối đa ${MAT_KHAU_TOI_DA} ký tự.`);
  if (!matKhau.trim()) throw badRequest("Mật khẩu không được chỉ có khoảng trắng.");
  if (taiKhoan && matKhau.toLowerCase().includes(taiKhoan.toLowerCase())) throw badRequest("Mật khẩu không được chứa tên đăng nhập.");
  if (new Set(matKhau).size < 4) throw badRequest("Mật khẩu quá đơn giản (lặp lại vài ký tự).");
}

/** Mật khẩu tạm ngẫu nhiên (tạo tài khoản đầu tiên bằng lệnh): 16 ký tự dễ đọc, bỏ các ký tự dễ nhầm (0/O, 1/l/I). */
export function matKhauNgauNhien(): string {
  const bo = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 16 }, () => bo[randomInt(bo.length)]).join("");
}
