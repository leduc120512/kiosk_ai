import { BACKEND_URL } from "@/lib/api";

/**
 * Ảnh tải lên (`/kho-anh/...`) để trang quản trị hiện ảnh xem trước: chuyển tiếp từ đường công khai của backend
 * (GET /website/cong/anh/...). Trang quản trị không đọc kho ảnh. Ảnh giao diện (`/images/...`) không đi qua đây: web tự phát.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ duong: string[] }> }) {
  const [goc, ...phan] = (await params).duong;
  if (goc !== "kho-anh" || !phan.length || phan.some((p) => !p || p === "." || p === "..") || !phan[phan.length - 1]?.endsWith(".webp")) {
    return new Response("Không có ảnh này.", { status: 404 });
  }
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/website/cong/anh/${phan.map(encodeURIComponent).join("/")}`, { cache: "no-store" });
  } catch {
    return new Response("Chưa kết nối được backend.", { status: 503 });
  }
  if (!res.ok || !res.body) return new Response("Không có ảnh này.", { status: res.status === 429 ? 429 : 404 });
  return new Response(res.body, {
    headers: { "Content-Type": "image/webp", "Cache-Control": res.headers.get("cache-control") ?? "private, max-age=300" },
  });
}
