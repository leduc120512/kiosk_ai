import { BACKEND_URL } from "@/lib/api";

/**
 * Ảnh của web để trang quản trị hiện ảnh xem trước: chuyển tiếp từ backend (GET /website/anh-tep/...),
 * trang quản trị không đọc thư mục ảnh. Chỉ cho .webp; backend tự chặn đường dẫn ra ngoài thư mục ảnh.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ duong: string[] }> }) {
  const phan = (await params).duong;
  if (!phan.length || phan.some((p) => !p || p === "." || p === "..") || !phan[phan.length - 1]?.endsWith(".webp")) {
    return new Response("Không có ảnh này.", { status: 404 });
  }
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/website/anh-tep/${phan.map(encodeURIComponent).join("/")}`, { cache: "no-store" });
  } catch {
    return new Response("Chưa kết nối được backend.", { status: 503 });
  }
  if (!res.ok || !res.body) return new Response("Không có ảnh này.", { status: res.status === 429 ? 429 : 404 });
  return new Response(res.body, {
    headers: { "Content-Type": "image/webp", "Cache-Control": res.headers.get("cache-control") ?? "private, max-age=300" },
  });
}
