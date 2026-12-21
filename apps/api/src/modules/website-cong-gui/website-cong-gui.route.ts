import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import type { CongGioiHan } from "@kiosk-ai/shared/utils";
import { CV_TOI_DA_BYTE, dauHieuBot, THONG_BAO_QUA_NHANH } from "@kiosk-ai/shared/utils";
import { ghiChan, luotCong } from "../website-chung/chong-spam.js";
import { AppError, badRequest } from "../../lib/http.js";
import { dangKyNhanTin, nhanHoSo, nhanYeuCau, type HoSoGui } from "./website-cong-gui.service.js";

/** Mã lỗi của @fastify/multipart khi tệp quá giới hạn hoặc gửi quá nhiều phần. */
const LOI_QUA_LON = new Set(["FST_REQ_FILE_TOO_LARGE", "FST_FILES_LIMIT", "FST_PARTS_LIMIT", "FST_FIELDS_LIMIT"]);
/** Các ô chữ của form ứng tuyển được nhận (ô khác bỏ qua). */
const O_HO_SO = new Set(["viTri", "hoTen", "soDienThoai", "email", "lienKet", "gioiThieu", "dongY", "trang", "nguon", "website", "_moLuc"]);

/*
 * Cổng công khai cho web Kiosk (khách không đăng nhập). Chống spam theo lớp:
 * giới hạn chung 30 lần mỗi phút mỗi IP (security.plugin) → giới hạn riêng từng cổng (MongoDB)
 * → ô bẫy, điền quá nhanh (trả như đã nhận, không lưu) → kiểm dữ liệu → gộp số gửi dồn → nội dung rác vào mục Rác.
 */

// Thân là đối tượng JSON nhỏ; kiểm chi tiết ở service (dùng chung luật với form web trong @kiosk-ai/shared).
const than = z.record(z.string(), z.unknown());

/** Chạy lớp giới hạn riêng và kiểm bot. Trả true nếu đã trả lời (bị chặn hoặc là bot). */
async function chan(cong: CongGioiHan, duong: string, req: FastifyRequest, reply: FastifyReply, d: Record<string, unknown>): Promise<boolean> {
  const cho = await luotCong(cong, req.ip);
  if (cho) {
    await ghiChan("qua-nhanh", duong, req.ip);
    await reply.code(429).header("Retry-After", String(cho)).send({ error: { code: "RATE_LIMITED", message: THONG_BAO_QUA_NHANH } });
    return true;
  }
  const bot = dauHieuBot(d, Date.now());
  if (bot) {
    await ghiChan(bot === "o-bay" ? "o-bay" : "dien-qua-nhanh", duong, req.ip);
    // Trả như đã nhận để bot không biết bị chặn.
    await reply.send({ data: { daNhan: true } });
    return true;
  }
  return false;
}

export default async function websiteCongGuiRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();

  r.post("/website/cong/lien-he", { schema: { body: than }, bodyLimit: 10_000 }, async (req, reply) => {
    if (await chan("lien-he", "/website/cong/lien-he", req, reply, req.body)) return reply;
    const kq = await nhanYeuCau(req.body, req.ip, "/website/cong/lien-he");
    return { data: { daNhan: true, maYeuCau: kq.maYeuCau } };
  });

  r.post("/website/cong/nhan-tin", { schema: { body: than }, bodyLimit: 2_000 }, async (req, reply) => {
    if (await chan("nhan-tin", "/website/cong/nhan-tin", req, reply, req.body)) return reply;
    await dangKyNhanTin(req.body);
    return { data: { daNhan: true } };
  });

  /** Hồ sơ ứng tuyển (multipart): các ô chữ, tệp CV ở khoá `cv` (PDF, Word, tối đa 5 MB). */
  r.post("/website/cong/tuyen-dung/ho-so", { bodyLimit: CV_TOI_DA_BYTE + 200_000 }, async (req, reply) => {
    if (!req.isMultipart()) throw badRequest("Gửi hồ sơ dạng multipart/form-data.");
    const g: HoSoGui = { o: {}, cv: null };
    try {
      for await (const phan of req.parts({ limits: { fileSize: CV_TOI_DA_BYTE, files: 1, fields: 20 } })) {
        if (phan.type === "file") {
          const du = await phan.toBuffer();
          if (phan.fieldname === "cv" && du.length > 0 && !g.cv) g.cv = { ten: phan.filename, du };
        } else if (O_HO_SO.has(phan.fieldname) && typeof phan.value === "string") g.o[phan.fieldname] = phan.value.slice(0, 3000);
      }
    } catch (e) {
      const ma = (e as { code?: string }).code ?? "";
      if (LOI_QUA_LON.has(ma)) throw new AppError(413, "TEP_QUA_LON", "Tệp lớn hơn 5 MB, bạn chọn tệp nhỏ hơn giúp.");
      throw e;
    }
    if (await chan("ho-so", "/website/cong/tuyen-dung/ho-so", req, reply, g.o)) return reply;
    const kq = await nhanHoSo(g);
    return { data: { daNhan: true, maHoSo: kq.maHoSo } };
  });
}
