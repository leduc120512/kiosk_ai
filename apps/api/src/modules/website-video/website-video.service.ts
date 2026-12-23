import { Binary, MongoServerError } from "mongodb";
import { taoSlug, TIEN_TO_KHO_VIDEO } from "@kiosk-ai/shared/utils";
import { badRequest, conflict, notFound } from "../../lib/http.js";
import { bang } from "../website-chung/bang.js";
import { CO_PHAN, daiPhan, docPhan, dsIdPhan, idPhan, soPhan, type VideoLuu } from "../website-chung/kho-video.js";
import { ghiNhatKy } from "../website-chung/nhat-ky.js";

const MOT_NGAY = 86_400_000;

/** Tệp mp4 thật: hộp đầu tiên là "ftyp". */
const laMp4 = (b: Buffer) => b.length > 12 && b.toString("ascii", 4, 8) === "ftyp";

/** Bỏ các lần tải dở quá một ngày (đóng trình duyệt, mất mạng giữa chừng) để không chiếm chỗ. */
async function donTaiDo(): Promise<void> {
  const b = bang();
  const do_ = await b.khoVideo.find({ xong: false, luc: { $lt: new Date(Date.now() - MOT_NGAY) } }).toArray();
  for (const v of do_) {
    await b.khoVideoPhan.deleteMany({ _id: { $in: dsIdPhan(v) } });
    await b.khoVideo.deleteOne({ _id: v._id, xong: false });
  }
}

/** Mở một lần tải: giữ chỗ đường dẫn, trả cỡ mỗi phần để trình duyệt cắt tệp. */
export async function moTai(tenTep: string, kichThuoc: number): Promise<{ duong: string; coPhan: number }> {
  if (!/\.mp4$/i.test(tenTep)) throw badRequest("Chỉ nhận video .mp4 (H.264).");
  await donTaiDo();
  const goc = taoSlug(tenTep.replace(/\.mp4$/i, "")) || "video";
  for (let i = 1; i <= 500; i++) {
    const ten = `${goc}${i === 1 ? "" : `-${i}`}.mp4`;
    const duong = TIEN_TO_KHO_VIDEO + ten;
    try {
      await bang().khoVideo.insertOne({ _id: duong, ten, kichThuoc, coPhan: CO_PHAN, xong: false, luc: new Date() });
      return { duong, coPhan: CO_PHAN };
    } catch (e) {
      if (!(e instanceof MongoServerError && e.code === 11000)) throw e;
    }
  }
  throw conflict("Đã có quá nhiều video trùng tên này, đổi tên tệp rồi tải lại.");
}

async function dangTai(duong: string): Promise<VideoLuu> {
  const v = await bang().khoVideo.findOne({ _id: duong });
  if (!v) throw notFound("Lần tải này không còn, chọn lại tệp để tải.");
  if (v.xong) throw conflict("Video này đã tải xong.");
  return v;
}

export async function ghiPhan(duong: string, i: number, du: Buffer): Promise<void> {
  const v = await dangTai(duong);
  if (!Number.isInteger(i) || i < 0 || i >= soPhan(v) || du.length !== daiPhan(v, i)) throw badRequest("Phần video gửi lên không khớp, tải lại từ đầu.");
  if (i === 0 && !laMp4(du)) throw badRequest("Tệp không phải video mp4 thật (chỉ đổi đuôi).");
  await bang().khoVideoPhan.replaceOne({ _id: idPhan(duong, i) }, { du: new Binary(du), dai: du.length }, { upsert: true });
}

/** Đã gửi hết: kiểm đủ từng phần rồi mới cho dùng. */
export async function xongTai(duong: string, ai: string): Promise<{ duong: string }> {
  const v = await dangTai(duong);
  const phan = await bang().khoVideoPhan.find({ _id: { $in: dsIdPhan(v) } }, { projection: { dai: 1 } }).toArray();
  if (phan.length !== soPhan(v) || phan.reduce((t, p) => t + p.dai, 0) !== v.kichThuoc || !(await docPhan(duong, 0)))
    throw badRequest("Video gửi lên chưa đủ, tải lại từ đầu.");
  await bang().khoVideo.updateOne({ _id: duong }, { $set: { xong: true, luc: new Date() } });
  await ghiNhatKy(ai, `tải video lên ${duong}`);
  return { duong };
}

export async function dsVideo(trang: { limit: number; offset: number }): Promise<{ ds: { duong: string; ten: string; kichThuoc: number }[]; tong: number }> {
  const c = bang().khoVideo;
  const [ds, tong] = await Promise.all([c.find({ xong: true }).sort({ luc: -1 }).skip(trang.offset).limit(trang.limit).toArray(), c.countDocuments({ xong: true })]);
  return { ds: ds.map((v) => ({ duong: v._id, ten: v.ten, kichThuoc: v.kichThuoc })), tong };
}

export const motVideo = (duong: string) => bang().khoVideo.findOne({ _id: duong, xong: true });
