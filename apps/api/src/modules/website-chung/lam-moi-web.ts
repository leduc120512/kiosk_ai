import type { FastifyInstance } from "fastify";
import { LAM_MOI_KHOA_DEV } from "@kiosk-ai/shared/utils";
import { env, laBanThat } from "../../config/env.js";

/*
 * Báo web khách làm mới trang ngay sau khi quản trị sửa (không chờ hết nhịp ISR): POST <WEB_URL>/api/lam-moi, khoá ở header.
 * Gọi sau MỌI thao tác ghi thành công của quản trị (route /website/... trừ cổng khách, đăng nhập). Nháp không lên web
 * (web chỉ đọc bản đã xuất bản), nên làm mới thừa sau một lần lưu nháp là vô hại. Gom các lần sửa liền nhau thành một lần gọi.
 */

const CHO_MS = 800;
let hen: NodeJS.Timeout | null = null;

function diaChiWeb(): string {
  return (env.WEB_URL || (laBanThat ? "" : "http://localhost:3050")).replace(/\/$/, "");
}

function khoa(): string {
  return env.LAM_MOI_KHOA || (laBanThat ? "" : LAM_MOI_KHOA_DEV);
}

async function goiLamMoi(app: FastifyInstance): Promise<void> {
  const url = diaChiWeb();
  const k = khoa();
  if (!url || !k) {
    app.log.warn("[lam-moi] thiếu WEB_URL hoặc LAM_MOI_KHOA: web chỉ cập nhật theo nhịp ISR");
    return;
  }
  try {
    const res = await fetch(`${url}/api/lam-moi`, { method: "POST", headers: { "x-lam-moi-khoa": k }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) app.log.warn(`[lam-moi] web trả ${res.status}`);
  } catch {
    // Web đang tắt: lần sau web chạy lên sẽ đọc dữ liệu mới.
    app.log.warn("[lam-moi] không gọi được web");
  }
}

/** Đăng ký hook: sửa thành công ở quản trị thì hẹn gọi làm mới web. */
export function dangKyLamMoiWeb(app: FastifyInstance): void {
  app.addHook("onResponse", async (req, reply) => {
    if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS" || reply.statusCode >= 400) return;
    const duong = req.url.split("?")[0] ?? "";
    // Đăng nhập, tài khoản quản trị, tải tệp video lên (chưa gắn vào đâu) không đổi gì trên web khách.
    if (!duong.startsWith("/website/") || ["/website/cong/", "/website/auth", "/website/tai-khoan", "/website/video"].some((g) => duong.startsWith(g))) return;
    if (hen) clearTimeout(hen);
    hen = setTimeout(() => {
      hen = null;
      void goiLamMoi(app);
    }, CHO_MS);
  });
}
