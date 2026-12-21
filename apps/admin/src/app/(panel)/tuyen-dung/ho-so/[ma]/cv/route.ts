import { cookies } from "next/headers";
import { BACKEND_URL, COOKIE_PHIEN, maDuong } from "@/lib/api";

/**
 * Tải tệp CV của hồ sơ: chuyển tiếp từ backend (GET /website/tuyen-dung/ho-so/:ma/cv) kèm token đăng nhập trong cookie.
 * Backend kiểm quyền, ghi lịch sử hồ sơ và nhật ký mỗi lần tải. Không lưu bộ nhớ đệm (dữ liệu cá nhân).
 */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ ma: string }> }): Promise<Response> {
  const { ma } = await ctx.params;
  const token = (await cookies()).get(COOKIE_PHIEN)?.value;
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/website/tuyen-dung/ho-so/${maDuong(ma)}/cv`, {
      headers: token ? { authorization: `Bearer ${token}` } : {},
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return new Response("Chưa kết nối được backend.", { status: 503 });
  }
  if (!res.ok) {
    const loi = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    return new Response(loi?.error?.message ?? "Không tải được CV.", { status: res.status, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  return new Response(res.body, {
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/octet-stream",
      "content-disposition": res.headers.get("content-disposition") ?? "attachment",
      "cache-control": "no-store",
    },
  });
}
