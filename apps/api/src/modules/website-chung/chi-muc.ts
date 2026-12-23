import { bang } from "./bang.js";

/** Tạo chỉ mục (idempotent: chạy nhiều lần không sao). Gọi lúc khởi động và lệnh db:indexes. */
export async function ensureIndexes(): Promise<void> {
  const b = bang();
  await Promise.all([
    b.chuWeb.createIndex({ trang: 1, section: 1, thuTu: 1 }),
    b.chuWeb.createIndex({ banNhap: 1 }),
    b.nhatKy.createIndex({ luc: -1 }),
    b.yeuCau.createIndex({ luc: -1 }),
    b.yeuCau.createIndex({ soDienThoai: 1, luc: -1 }),
    b.yeuCau.createIndex({ trangThai: 1, luc: -1 }),
    b.hoSo.createIndex({ viTri: 1, luc: -1 }),
    b.hoSo.createIndex({ trangThai: 1, luc: -1 }),
    b.baiViet.createIndex({ slug: 1 }, { unique: true }),
    b.baiViet.createIndex({ trangThai: 1, suaLuc: -1 }),
    b.baiViet.createIndex({ trangThai: 1, ngayDang: -1 }),
    b.baiViet.createIndex({ chuDe: 1, ngayDang: -1 }),
    b.anh.createIndex({ xoaLuc: 1, thuMuc: 1, ten: 1 }),
    b.khoVideo.createIndex({ xong: 1, luc: -1 }),
    b.yeuCau.createIndex({ nguon: 1 }),
    b.hoSo.createIndex({ luc: -1 }),
    b.hoSo.createIndex({ soDienThoai: 1 }),
    b.hoSo.createIndex({ email: 1 }),
    b.hoSo.createIndex({ trangThai: 1, "phongVan.ngay": 1, "phongVan.gio": 1 }),
    b.nhanTin.createIndex({ luc: -1 }),
    b.nhanTin.createIndex({ trangThai: 1, luc: -1 }),
    b.viTri.createIndex({ thuTu: 1 }),
    b.phongBan.createIndex({ thuTu: 1 }),
    // Lượt gửi tự xoá sau 24 giờ, lần chặn sau 30 ngày (TTL).
    b.luotGui.createIndex({ luc: 1 }, { expireAfterSeconds: 86_400 }),
    b.luotGui.createIndex({ khoa: 1, luc: -1 }),
    b.chanSpam.createIndex({ luc: 1 }, { expireAfterSeconds: 30 * 86_400 }),
    // Tên đăng nhập duy nhất trong các tài khoản chưa xoá (xoá mềm rồi thì tên dùng lại được).
    b.nguoiDung.createIndex({ taiKhoan: 1 }, { unique: true, partialFilterExpression: { daXoa: false } }),
    // Phiên tự xoá lúc hết hạn (TTL).
    b.phien.createIndex({ hetHan: 1 }, { expireAfterSeconds: 0 }),
    b.phien.createIndex({ nguoiDungId: 1 }),
  ]);
}
