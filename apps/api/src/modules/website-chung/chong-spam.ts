import { cheIp, LUAT_LUOT, type CongGioiHan } from "@kiosk-ai/shared/utils";
import { bang } from "./bang.js";

/*
 * Chống spam cho cổng công khai (/website/cong/*), làm theo ERP Long Đỗ:
 * - Giới hạn chung 30 lần mỗi phút mỗi IP: @fastify/rate-limit ở security.plugin.
 * - Giới hạn riêng từng cổng (liên hệ, nhận tin, ứng tuyển): đếm trong MongoDB (giữ qua lần khởi động lại, chạy nhiều máy vẫn đúng).
 * - Lần bị chặn ghi bảng web_chan_spam (tự xoá sau 30 ngày) và nhật ký, cùng IP cùng cổng một lần mỗi phút.
 * Không ghi nội dung khách gửi, IP che phần cuối.
 */

/** Ghi một lượt gửi của IP ở cổng này. Trả số giây phải chờ nếu đã quá giới hạn, 0 là cho gửi. */
export async function luotCong(cong: CongGioiHan, ip: string): Promise<number> {
  const b = bang();
  const luat = LUAT_LUOT[cong];
  const bayGio = Date.now();
  const khoa = `${cong}|${ip}`;
  const tuLuc = new Date(bayGio - luat.cuaSoGiay * 1000);
  // Ghi lượt trước rồi mới đếm các lượt đứng trước nó (theo _id tăng dần): gửi song song cũng không lọt quá giới hạn.
  const { insertedId } = await b.luotGui.insertOne({ khoa, luc: new Date(bayGio) });
  const truoc = await b.luotGui.countDocuments({ khoa, luc: { $gt: tuLuc }, _id: { $lt: insertedId } });
  if (truoc < luat.toiDa) return 0;
  await b.luotGui.deleteOne({ _id: insertedId });
  const dau = await b.luotGui.findOne({ khoa, luc: { $gt: tuLuc } }, { sort: { luc: 1 }, projection: { luc: 1 } });
  return Math.max(1, Math.ceil(((dau?.luc.getTime() ?? bayGio) + luat.cuaSoGiay * 1000 - bayGio) / 1000));
}

/**
 * Đăng nhập quản trị: đếm lần SAI theo TÊN ĐĂNG NHẬP (không theo IP: trang quản trị gọi backend từ máy chủ Next nên mọi người
 * chung một IP, khoá theo IP là khoá cả văn phòng). Trả số giây tài khoản còn bị khoá nếu đã sai đủ số lần trong cửa sổ, 0 là cho thử.
 */
export async function khoaDangNhap(taiKhoan: string): Promise<number> {
  const luat = LUAT_LUOT["dang-nhap-sai"];
  const bayGio = Date.now();
  const tuLuc = new Date(bayGio - luat.cuaSoGiay * 1000);
  const khoa = `dang-nhap-sai|${taiKhoan}`;
  const sai = await bang().luotGui.countDocuments({ khoa, luc: { $gt: tuLuc } });
  if (sai < luat.toiDa) return 0;
  const dau = await bang().luotGui.findOne({ khoa, luc: { $gt: tuLuc } }, { sort: { luc: 1 }, projection: { luc: 1 } });
  return Math.max(1, Math.ceil(((dau?.luc.getTime() ?? bayGio) + luat.cuaSoGiay * 1000 - bayGio) / 1000));
}

/** Ghi một lần nhập sai mật khẩu của tài khoản (đăng nhập hay đổi mật khẩu). */
export async function ghiDangNhapSai(taiKhoan: string): Promise<void> {
  await bang().luotGui.insertOne({ khoa: `dang-nhap-sai|${taiKhoan}`, luc: new Date() });
}

/** Đăng nhập đúng thì xoá các lần sai trước đó của tài khoản. */
export async function xoaDangNhapSai(taiKhoan: string): Promise<void> {
  await bang().luotGui.deleteMany({ khoa: `dang-nhap-sai|${taiKhoan}` });
}

export type LoaiChan = "qua-nhanh" | "o-bay" | "dien-qua-nhanh" | "rac" | "dang-nhap-sai";

const TEN_LOAI: Record<LoaiChan, string> = {
  "qua-nhanh": "gửi quá số lượt cho phép",
  "o-bay": "bot điền ô bẫy",
  "dien-qua-nhanh": "điền form nhanh bất thường (bot)",
  rac: "nội dung giống rác, đã vào mục Rác",
  "dang-nhap-sai": "đăng nhập sai quá số lần",
};

/** Giảm trùng nhật ký (như ERP): cùng khoá, cùng cổng chỉ ghi một lần mỗi 60 giây. */
const daGhi = new Map<string, number>();
function nenGhi(khoa: string, cong: string): boolean {
  const k = `${khoa}::${cong}`;
  const bayGio = Date.now();
  const truoc = daGhi.get(k);
  if (truoc !== undefined && bayGio - truoc < 60_000) return false;
  if (daGhi.size > 1000) daGhi.clear();
  daGhi.set(k, bayGio);
  return true;
}

/** Ghi một lần chặn. Lỗi ghi thì bỏ qua (không làm hỏng việc trả lời khách). */
export async function ghiChan(loai: LoaiChan, cong: string, ip: string): Promise<void> {
  try {
    const b = bang();
    const ipChe = cheIp(ip);
    // Mỗi khoá, mỗi cổng một bản ghi mỗi phút; các lần sau trong phút đó chỉ cộng soLan (dội nhiều cũng không phình bảng).
    if (nenGhi(`${loai}|${ip}`, cong)) {
      await b.chanSpam.insertOne({ luc: new Date(), loai, cong, ip: ipChe, soLan: 1 });
      await b.nhatKy.insertOne({ ai: "Hệ thống", viec: `chặn spam ở ${cong}: ${TEN_LOAI[loai]} (IP ${ipChe})`, luc: new Date() });
    } else {
      await b.chanSpam.findOneAndUpdate({ loai, cong, ip: ipChe }, { $inc: { soLan: 1 } }, { sort: { luc: -1 } });
    }
  } catch {
    // Ghi không được thì thôi, chặn vẫn có hiệu lực.
  }
}

/** Số lần chặn theo loại trong N ngày, cho màn Khách liên hệ. */
export async function demChan(ngay: number): Promise<Record<string, number>> {
  const ds = await bang()
    .chanSpam.aggregate<{ _id: string; n: number }>([{ $match: { luc: { $gt: new Date(Date.now() - ngay * 86_400_000) } } }, { $group: { _id: "$loai", n: { $sum: { $ifNull: ["$soLan", 1] } } } }])
    .toArray();
  return Object.fromEntries(ds.map((x) => [x._id, x.n]));
}
