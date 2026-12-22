import { after, NextResponse, type NextRequest } from "next/server";
import { coTaiKhoan, type NguoiDangNhap } from "@/features/auth/queries";
import { api, BACKEND_URL, COOKIE_DAU, COOKIE_PHIEN, LoiApi } from "@/lib/api";
import { DUONG_GOC } from "@/lib/duong-goc";

/*
 * POST /quan-tri/phien: đăng nhập từ hộp "Đăng nhập" trên web khách (quản trị không có trang đăng nhập riêng).
 * Hộp gửi JSON { taiKhoan, matKhau, ghiNho }; ở đây hỏi backend, giữ token trong cookie httpOnly chỉ gửi cho /quan-tri,
 * trả { doiMatKhau } để hộp biết vào Bảng tin hay trang đổi mật khẩu.
 * GET: header web hỏi ai đang đăng nhập, trả { nguoi: { ten } | null }. DELETE: đăng xuất (header web và quản trị).
 */

// Host trình duyệt dùng để mở web (cùng biến với allowedOrigins của server action ở next.config.ts).
const HOST_WEB = (process.env.WEB_HOST || "localhost:3050").split(",").map((h) => h.trim()).filter(Boolean);

/**
 * Chỉ nhận lời gọi từ chính trang web (chống trang lạ đăng nhập hộ vào tài khoản của nó). Trình duyệt luôn gửi Origin khi POST
 * bằng fetch; ngoài ra phải là JSON, nên trang lạ gửi sang bị chặn ở bước hỏi trước của CORS.
 */
function cungNguon(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin || !req.headers.get("content-type")?.startsWith("application/json")) return false;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  return [...HOST_WEB, req.headers.get("x-forwarded-host"), req.headers.get("host")].includes(host);
}

const loi = (status: number, thongBao: string) => NextResponse.json({ loi: thongBao }, { status });

const KHONG_LUU = { "cache-control": "private, no-store" };

/** Xoá cả cookie phiên lẫn dấu ở header web. */
function xoaCookie(res: NextResponse): NextResponse {
  res.cookies.set(COOKIE_PHIEN, "", { path: DUONG_GOC, maxAge: 0 });
  res.cookies.set(COOKIE_DAU, "", { path: "/", maxAge: 0 });
  return res;
}

export async function GET(req: NextRequest) {
  if (!req.cookies.get(COOKIE_PHIEN)?.value) {
    // Hộp đăng nhập vừa mở: đánh thức backend (gói miễn phí ngủ khi vắng) trong lúc người dùng gõ.
    after(() => fetch(`${BACKEND_URL}/health`, { cache: "no-store", signal: AbortSignal.timeout(5_000) }).catch(() => undefined));
    // Chỉ bỏ dấu thừa, không đụng cookie phiên: câu trả lời này có thể về sau khi đăng nhập vừa đặt cookie xong.
    const res = NextResponse.json({ nguoi: null }, { headers: KHONG_LUU });
    if (req.cookies.has(COOKIE_DAU)) res.cookies.set(COOKIE_DAU, "", { path: "/", maxAge: 0 });
    return res;
  }
  try {
    const { ten } = await api<NguoiDangNhap>("/website/auth/toi", { khongChuyen: true });
    return NextResponse.json({ nguoi: { ten } }, { headers: KHONG_LUU });
  } catch (e) {
    // Hết phiên thật thì xoá cookie; backend chưa trả lời thì giữ, lần sau hỏi lại.
    if (e instanceof LoiApi && e.status === 401) return xoaCookie(NextResponse.json({ nguoi: null }, { headers: KHONG_LUU }));
    return loi(503, "Chưa kết nối được máy chủ, thử lại sau ít phút.");
  }
}

export async function DELETE(req: NextRequest) {
  if (!cungNguon(req)) return loi(403, "Yêu cầu không hợp lệ.");
  try {
    await api("/website/auth/dang-xuat", { method: "POST", khongChuyen: true });
  } catch {
    // Phiên đã hết hay backend không trả lời: vẫn xoá cookie.
  }
  return xoaCookie(NextResponse.json({ ok: true }));
}

export async function POST(req: NextRequest) {
  if (!cungNguon(req)) return loi(403, "Yêu cầu không hợp lệ.");
  let than: unknown;
  try {
    than = await req.json();
  } catch {
    return loi(400, "Yêu cầu không hợp lệ.");
  }
  const g = typeof than === "object" && than !== null ? (than as Record<string, unknown>) : {};
  const taiKhoan = typeof g.taiKhoan === "string" ? g.taiKhoan.slice(0, 100) : "";
  const matKhau = typeof g.matKhau === "string" ? g.matKhau.slice(0, 200) : "";
  if (!taiKhoan.trim() || !matKhau) return loi(400, "Nhập tên đăng nhập và mật khẩu.");

  let kq: { token: string; hetHan: string; nguoiDung: { phaiDoiMatKhau: boolean } };
  try {
    kq = await api("/website/auth/dang-nhap", { body: { taiKhoan, matKhau }, khongChuyen: true });
  } catch (e) {
    if (!(e instanceof LoiApi) || e.status >= 500) return loi(503, "Chưa kết nối được máy chủ, thử lại sau ít phút.");
    // Máy mới dựng chưa có tài khoản nào: nói cách tạo tài khoản đầu tiên thay cho câu sai mật khẩu.
    if (e.status === 401 && !(await coTaiKhoan().catch(() => true))) {
      return loi(401, "Chưa có tài khoản quản trị nào. Người quản lý máy chủ tạo tài khoản đầu tiên bằng lệnh tai-khoan (xem README của repo).");
    }
    return loi(e.status, e.message);
  }

  const res = NextResponse.json({ doiMatKhau: kq.nguoiDung.phaiDoiMatKhau });
  // Không ghi nhớ: cookie mất khi đóng trình duyệt. Ghi nhớ: giữ tới hết phiên ở backend.
  const han = g.ghiNho === true ? { expires: new Date(kq.hetHan) } : {};
  const chung = { sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", ...han };
  res.cookies.set(COOKIE_PHIEN, kq.token, {
    ...chung,
    httpOnly: true,
    // Cookie phiên chỉ gửi cho trang quản trị, không gửi kèm khi khách xem web.
    path: DUONG_GOC,
  });
  res.cookies.set(COOKIE_DAU, "1", { ...chung, path: "/" });
  return res;
}
