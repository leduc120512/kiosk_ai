// Lệnh `pnpm --filter @kiosk-ai/api db:seed`: đưa dữ liệu web vào MongoDB.
// - Cơ sở dữ liệu trống (máy mới): nạp đủ từ code (trang, ô chữ, danh sách lặp, giải pháp, chính sách, bài viết, vị trí tuyển dụng,
//   thông tin chung, thư viện ảnh, phòng ban), tạo chỉ mục.
// - Đã có dữ liệu (chạy mỗi lần đưa code lên): kê lại ô chữ, ảnh giao diện theo code mới nhất (sau khi chạy `ke-web`), GIỮ chữ,
//   mô tả ảnh đã sửa ở quản trị; thêm giải pháp, trang chính sách mới có trong code. Không ghi đè nội dung nào đã có.
// Không bao giờ tạo dữ liệu khách (yêu cầu, hồ sơ, email): đó là dữ liệu thật do khách gửi.
import { mongoClient } from "./client.js";
import { bang } from "../modules/website-chung/bang.js";
import { ensureIndexes } from "../modules/website-chung/chi-muc.js";
import { ghiChuTuCode, keAnhGiaoDien, napDuLieuGoc, themNoiDungThieu } from "../modules/website-nap-du-lieu/website-nap-du-lieu.service.js";

await mongoClient.connect();
try {
  await ensureIndexes();
  const trong = (await bang().trangWeb.countDocuments()) === 0;
  if (trong) {
    const kq = await napDuLieuGoc();
    await bang().nhatKy.insertOne({ ai: "Hệ thống", viec: `nạp dữ liệu từ code (lệnh db:seed): ${kq.chu} ô chữ, ${kq.giaiPhap} giải pháp, ${kq.chinhSach} chính sách, ${kq.baiViet} bài viết, ${kq.viTri} vị trí, ${kq.anh} ảnh`, luc: new Date() });
    console.log("Đã nạp dữ liệu từ code:", kq);
  } else {
    const kq = await ghiChuTuCode();
    const moi = await themNoiDungThieu();
    const anh = await keAnhGiaoDien();
    const them = moi.giaiPhap || moi.chinhSach ? `, thêm ${moi.giaiPhap} giải pháp, ${moi.chinhSach} chính sách mới` : "";
    await bang().nhatKy.insertOne({ ai: "Hệ thống", viec: `kê lại ô chữ theo code (lệnh db:seed): ${kq.chu} ô chữ, giữ ${kq.giuSua} ô đã sửa${them}, ${anh} ảnh giao diện`, luc: new Date() });
    console.log(`Đã kê lại ô chữ: ${kq.trang} trang, ${kq.chu} ô chữ, giữ ${kq.giuSua} ô đã sửa${them}; ${anh} ảnh giao diện.`);
  }
} finally {
  await mongoClient.close();
}
