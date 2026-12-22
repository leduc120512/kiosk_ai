import type { NguonYeuCau } from "@kiosk-ai/shared/types";
import { chuanHoaTrang, chuTim, dauHieuRac, homNayVn, kiemTraYeuCauTuVan, laEmail, laSoDienThoai, SDT_TOI_DA_24H } from "@kiosk-ai/shared/utils";
import { bang } from "../website-chung/bang.js";
import { sinhMa } from "../website-chung/bo-dem-ma.js";
import { ghiChan } from "../website-chung/chong-spam.js";
import { AppError, badRequest } from "../../lib/http.js";
import { duoiCv, luuCv } from "../website-chung/kho-cv.js";

const NGUON: NguonYeuCau[] = ["form-lien-he", "popup-lien-he", "tro-ly"];

/**
 * Phiên bản trang "Bảo vệ dữ liệu cá nhân" đang chạy lúc khách đồng ý (bằng chứng đồng ý, docs/BACKEND.md mục 6.2).
 * Backend tự tra, không tin số trình duyệt gửi lên.
 */
async function phienBanChinhSachDuLieu(): Promise<number> {
  return (await bang().chinhSach.findOne({ _id: "bao-ve-du-lieu-ca-nhan" }, { projection: { phienBan: 1 } }))?.phienBan ?? 1;
}

/**
 * Lưu yêu cầu tư vấn khách gửi (đã qua giới hạn lượt và kiểm bot ở route).
 * Cùng số gửi dồn trong 24 giờ thì gộp vào yêu cầu đang mở; nội dung giống rác thì vẫn lưu nhưng vào mục Rác.
 */
export async function nhanYeuCau(d: Record<string, unknown>, ip: string, cong: string): Promise<{ maYeuCau: string }> {
  const kt = kiemTraYeuCauTuVan(d);
  if (!kt.hopLe) throw badRequest(kt.loi);
  if (d.dongY !== true) throw badRequest("Bạn cần đồng ý để chúng tôi liên hệ lại.");
  const y = kt.duLieu;
  const nguon = NGUON.includes(d.nguon as NguonYeuCau) ? (d.nguon as NguonYeuCau) : "form-lien-he";
  const trang = chuanHoaTrang(d.trang);
  const phienBan = await phienBanChinhSachDuLieu();
  const b = bang();
  const luc = new Date();

  const cungSo = await b.yeuCau.find({ soDienThoai: y.soDienThoai, luc: { $gt: new Date(luc.getTime() - 86_400_000) } }, { projection: { trangThai: 1 } }).sort({ luc: -1 }).toArray();
  const moGan = cungSo.find((x) => x.trangThai !== "rac" && x.trangThai !== "khong-phu-hop" && x.trangThai !== "thanh-cong");
  if (moGan && (cungSo.length >= SDT_TOI_DA_24H || moGan.trangThai === "moi")) {
    await b.yeuCau.updateOne({ _id: moGan._id }, { $push: { lichSu: { luc, ai: "Hệ thống", viec: `khách gửi lại từ ${nguon} (trang ${trang}): ${y.nhuCau}${y.moTa ? `, “${y.moTa.slice(0, 200)}”` : ""}` } } });
    return { maYeuCau: moGan._id };
  }

  const rac = dauHieuRac(y);
  if (rac) await ghiChan("rac", cong, ip);
  const ma = await sinhMa("KA");
  await b.yeuCau.insertOne({
    _id: ma,
    luc,
    hoTen: y.hoTen.slice(0, 120),
    soDienThoai: y.soDienThoai,
    congTy: (y.congTy ?? "").slice(0, 200),
    nhuCau: y.nhuCau,
    moTa: (y.moTa ?? "").slice(0, 2000),
    nguon,
    trang,
    trangThai: rac ? "rac" : "moi",
    phuTrach: "",
    ghiChu: "",
    dongY: { luc, phienBan },
    lichSu: [{ luc, ai: "Hệ thống", viec: `nhận yêu cầu, trang ${trang}${rac ? `; tự vào mục Rác: ${rac}` : ""}` }],
    timKiem: chuTim(y.hoTen, y.soDienThoai, ma, y.congTy),
  });
  await b.nhatKy.insertOne({ ai: "Hệ thống", viec: `nhận yêu cầu tư vấn ${ma}${rac ? " (vào mục Rác)" : ""}`, luc });
  return { maYeuCau: ma };
}

/** Đăng ký nhận bản tin. Chưa có SMTP thì vào thẳng "Đang nhận"; có SMTP thì sẽ là "Chờ xác nhận" (xác nhận hai bước). */
export async function dangKyNhanTin(d: Record<string, unknown>): Promise<void> {
  const email = typeof d.email === "string" ? d.email.trim().toLowerCase() : "";
  if (!laEmail(email) || email.length > 200) throw badRequest("Email chưa đúng.");
  // Chỉ thêm email mới. Email đã có (kể cả đã huỷ) giữ nguyên: người lạ không bật lại được lựa chọn từ chối của khách.
  // Khách đã huỷ muốn nhận lại thì chờ xác nhận hai bước qua thư (khi có SMTP). Trả lời như nhau để không lộ email nào đã có.
  await bang().nhanTin.updateOne(
    { _id: email },
    { $setOnInsert: { luc: new Date(), nguon: `Trang ${chuanHoaTrang(d.trang)}`, trangThai: "dang-nhan" } },
    { upsert: true },
  );
}

export interface HoSoGui {
  /** Các ô chữ của form (đã gom từ multipart). */
  o: Record<string, string>;
  cv: { ten: string; du: Buffer } | null;
}

/**
 * Nhận hồ sơ ứng tuyển (đã qua giới hạn lượt và kiểm bot ở route). Kiểm lại mọi ô như form web (kiemTraHoSoUngTuyen),
 * vị trí phải đang tuyển, CV kiểm theo nội dung tệp. Lưu CV vào kho riêng (modules/website-chung/kho-cv), hồ sơ vào web_ho_so.
 */
export async function nhanHoSo({ o, cv }: HoSoGui): Promise<{ maHoSo: string }> {
  const hoTen = (o.hoTen ?? "").trim().slice(0, 120);
  const soDienThoai = (o.soDienThoai ?? "").replace(/[\s.]/g, "");
  const email = (o.email ?? "").trim().toLowerCase();
  const lienKet = (o.lienKet ?? "").trim().slice(0, 300);
  const gioiThieu = (o.gioiThieu ?? "").trim().slice(0, 2000);
  if (!hoTen) throw badRequest("Bạn nhập họ và tên giúp.");
  if (!laSoDienThoai(soDienThoai)) throw badRequest("Số điện thoại chưa đúng, ví dụ 0912 345 678.");
  if (!laEmail(email) || email.length > 200) throw badRequest("Email chưa đúng.");
  if (lienKet && !/^https?:\/\/\S+$/i.test(lienKet)) throw badRequest("Link hồ sơ cần bắt đầu bằng https://");
  if (!cv && !lienKet) throw badRequest("Bạn gửi kèm CV hoặc một link hồ sơ giúp.");
  if (o.dongY !== "true") throw badRequest("Bạn cần đồng ý để chúng tôi lưu hồ sơ.");

  const duoi = cv ? duoiCv(cv.ten, cv.du) : null;
  if (cv && !duoi) throw new AppError(400, "TEP_KHONG_HOP_LE", "CV nhận tệp PDF hoặc Word (tệp phải đúng định dạng, không đổi đuôi).");

  const b = bang();
  const idViTri = (o.viTri ?? "").trim().slice(0, 80);
  let tenViTri = "Hồ sơ chung";
  if (idViTri) {
    const v = await b.viTri.findOne({ _id: idViTri }, { projection: { trangThai: 1, "giaTri.ten": 1, "giaTri.hanNop": 1 } });
    if (!v) throw badRequest("Không có vị trí này.");
    if (v.trangThai !== "dang-tuyen") throw new AppError(409, "VI_TRI_DA_DONG", "Vị trí này đã ngừng nhận hồ sơ.");
    if (v.giaTri.hanNop < homNayVn()) throw new AppError(409, "VI_TRI_HET_HAN", "Vị trí này đã hết hạn nộp hồ sơ.");
    tenViTri = v.giaTri.ten;
  }

  // Nộp lại cùng vị trí: vẫn nhận đủ (có thể là CV mới), chỉ ghi rõ để người xử lý biết là một người.
  const truoc = await b.hoSo.findOne({ viTri: idViTri, $or: [{ soDienThoai }, { email }] }, { projection: { _id: 1 }, sort: { luc: -1 } });
  const ma = await sinhMa("HS");
  const luc = new Date();
  if (cv && duoi) await luuCv(ma, duoi, cv.du);
  const trang = chuanHoaTrang(o.trang);
  await b.hoSo.insertOne({
    _id: ma,
    viTri: idViTri,
    hoTen,
    soDienThoai,
    email,
    kinhNghiem: "",
    lienKet,
    gioiThieu,
    ...(cv && duoi ? { cv: { ten: cv.ten.slice(0, 200), kb: Math.max(1, Math.round(cv.du.length / 1024)), duoi } } : {}),
    nguon: `Web, trang ${trang}`,
    luc,
    trangThai: "moi",
    dongY: { luc, phienBan: await phienBanChinhSachDuLieu() },
    lichSu: [{ luc, ai: "Hệ thống", viec: `nhận hồ sơ ứng tuyển ${tenViTri}${cv ? ", kèm CV" : ""}${truoc ? `; ứng viên đã nộp vị trí này trước đó: ${truoc._id}` : ""}` }],
    timKiem: chuTim(hoTen, soDienThoai, email, ma),
  });
  await b.nhatKy.insertOne({ ai: "Hệ thống", viec: `nhận hồ sơ ứng tuyển ${ma} (${tenViTri})`, luc });
  return { maHoSo: ma };
}
