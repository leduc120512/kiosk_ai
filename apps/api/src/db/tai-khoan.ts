// Lệnh `pnpm --filter @kiosk-ai/api tai-khoan -- --tai-khoan <tên> [--ho-ten "<Họ tên>"] [--dat-lai]`:
// - Chưa có tài khoản tên đó: tạo mới (dùng để tạo tài khoản quản trị đầu tiên, hoặc khi không còn ai vào được quản trị).
// - Có rồi và có --dat-lai: đặt lại mật khẩu, mở khoá, đăng xuất mọi máy (quên mật khẩu mà không còn quản trị viên nào khác).
// Mật khẩu: lấy ở biến môi trường MAT_KHAU_MOI nếu có (không in ra), không thì sinh ngẫu nhiên và in ra MỘT lần.
// Lần đăng nhập đầu luôn bắt đổi mật khẩu. Lệnh chạy trên máy chủ (cần quyền vào MongoDB), không có đường nào qua web.
import { parseArgs } from "node:util";
import { mongoClient } from "./client.js";
import { bang } from "../modules/website-chung/bang.js";
import { ensureIndexes } from "../modules/website-chung/chi-muc.js";
import { xoaDangNhapSai } from "../modules/website-chung/chong-spam.js";
import { ghiNhatKy } from "../modules/website-chung/nhat-ky.js";
import { bamMatKhau, kiemMatKhauMoi, matKhauNgauNhien } from "../modules/website-auth/mat-khau.js";
import { chuanTaiKhoan, xoaPhien } from "../modules/website-auth/website-auth.service.js";
import { taoTaiKhoan } from "../modules/website-auth/website-tai-khoan.service.js";
import { AppError } from "../lib/http.js";

// pnpm chuyển nguyên dấu "--" sang lệnh: bỏ đi, còn lại là tham số.
const { values: thamSo } = parseArgs({
  args: process.argv.slice(2).filter((a) => a !== "--"),
  options: { "tai-khoan": { type: "string" }, "ho-ten": { type: "string" }, "dat-lai": { type: "boolean", default: false } },
  allowPositionals: false,
});

const tk = chuanTaiKhoan(thamSo["tai-khoan"] ?? "");
if (!tk) {
  console.error('Thiếu tên đăng nhập. Vd: pnpm --filter @kiosk-ai/api tai-khoan -- --tai-khoan admin --ho-ten "Nguyễn Văn A"');
  process.exit(1);
}
const tuNhap = process.env.MAT_KHAU_MOI ?? "";
const matKhau = tuNhap || matKhauNgauNhien();
const AI = "Hệ thống (lệnh tai-khoan)";

await mongoClient.connect();
try {
  await ensureIndexes();
  const co = await bang().nguoiDung.findOne({ taiKhoan: tk, daXoa: false });
  if (co && !thamSo["dat-lai"]) {
    console.error(`Tài khoản "${tk}" đã có. Thêm --dat-lai để đặt lại mật khẩu.`);
    process.exitCode = 1;
  } else if (co) {
    kiemMatKhauMoi(matKhau, tk);
    await bang().nguoiDung.updateOne({ _id: co._id }, { $set: { matKhauBam: await bamMatKhau(matKhau), phaiDoiMatKhau: true, trangThai: "hoat-dong", suaLuc: new Date() } });
    await xoaPhien(co._id);
    await xoaDangNhapSai(tk);
    await ghiNhatKy(AI, `đặt lại mật khẩu, mở khoá tài khoản ${tk}`);
    console.log(`Đã đặt lại mật khẩu tài khoản "${tk}".`);
  } else {
    await taoTaiKhoan({ taiKhoan: tk, hoTen: thamSo["ho-ten"] ?? tk, matKhau }, AI);
    console.log(`Đã tạo tài khoản "${tk}".`);
  }
  if (!process.exitCode) {
    console.log(tuNhap ? "Mật khẩu: theo MAT_KHAU_MOI." : `Mật khẩu tạm (chỉ hiện lần này): ${matKhau}`);
    console.log("Lần đăng nhập đầu sẽ phải đổi mật khẩu.");
  }
} catch (e) {
  console.error(e instanceof AppError ? e.message : e);
  process.exitCode = 1;
} finally {
  await mongoClient.close();
}
