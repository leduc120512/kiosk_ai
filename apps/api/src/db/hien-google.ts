// Lệnh `pnpm --filter @kiosk-ai/api hien-google [-- --that]`: tắt cờ "Ẩn khỏi Google" của mọi bài viết, vị trí tuyển dụng.
// Dùng MỘT lần cho cơ sở dữ liệu nạp trước 23/12/2026: bộ dữ liệu gốc cũ bật sẵn cờ này nên cả 11 bài, 7 vị trí bị noindex.
// Không có --that thì chỉ kê ra, không ghi gì. Bài nào muốn giấu thật thì bật lại ở quản trị sau khi chạy.
import { mongoClient } from "./client.js";
import { bang } from "../modules/website-chung/bang.js";
import { ghiNhatKy } from "../modules/website-chung/nhat-ky.js";

const that = process.argv.includes("--that");
await mongoClient.connect();
try {
  const b = bang();
  const [bai, viTri] = await Promise.all([
    b.baiViet.find({ khongIndex: true }, { projection: { tieuDe: 1 } }).toArray(),
    b.viTri.find({ "giaTri.khongIndex": true }, { projection: { "giaTri.ten": 1 } }).toArray(),
  ]);
  for (const x of bai) console.log(`Bài viết: ${x.tieuDe}`);
  for (const x of viTri) console.log(`Vị trí: ${x.giaTri.ten}`);
  if (!bai.length && !viTri.length) console.log("Không có bài, vị trí nào đang ẩn khỏi Google.");
  else if (!that) console.log(`Đang ẩn ${bai.length} bài, ${viTri.length} vị trí. Thêm "-- --that" để tắt cờ.`);
  else {
    // Đổi suaLuc để form đang mở ở quản trị không ghi đè lại cờ cũ mà không hỏi.
    const suaLuc = new Date();
    await b.baiViet.updateMany({ _id: { $in: bai.map((x) => x._id) } }, { $set: { khongIndex: false, suaLuc } });
    await b.viTri.updateMany({ _id: { $in: viTri.map((x) => x._id) } }, { $set: { "giaTri.khongIndex": false, suaLuc } });
    await ghiNhatKy("Hệ thống (lệnh hien-google)", `tắt Ẩn khỏi Google cho ${bai.length} bài viết, ${viTri.length} vị trí tuyển dụng`);
    console.log(`Đã tắt cờ cho ${bai.length} bài, ${viTri.length} vị trí. Web cập nhật trong vòng 10 phút.`);
  }
} finally {
  await mongoClient.close();
}
