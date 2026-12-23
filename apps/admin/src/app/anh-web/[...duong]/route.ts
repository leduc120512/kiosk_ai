import { BACKEND_URL } from "@/lib/api";

/** Kho nào, đuôi tệp nào, đường công khai nào của backend. */
const KHO: Record<string, { duoi: string; cong: string }> = {
  "kho-anh": { duoi: ".webp", cong: "anh" },
  "kho-video": { duoi: ".mp4", cong: "video" },
};
const CHUYEN_TIEP = ["content-type", "content-length", "content-range", "accept-ranges"];

/**
 * Ảnh, video tải lên (`/kho-anh/...`, `/kho-video/...`) để trang quản trị xem trước: chuyển tiếp từ đường công khai của backend
 * (GET /website/cong/anh/..., /website/cong/video/...), kèm Range để video tua được. Trang quản trị không đọc kho.
 * Ảnh giao diện (`/images/...`) không đi qua đây: web tự phát.
 */
export async function GET(req: Request, { params }: { params: Promise<{ duong: string[] }> }) {
  const [goc = "", ...phan] = (await params).duong;
  const kho = Object.hasOwn(KHO, goc) ? KHO[goc] : undefined;
  if (!kho || !phan.length || phan.some((p) => !p || p === "." || p === "..") || !phan[phan.length - 1]?.endsWith(kho.duoi)) {
    return new Response("Không có tệp này.", { status: 404 });
  }
  const range = req.headers.get("range");
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/website/cong/${kho.cong}/${phan.map(encodeURIComponent).join("/")}`, { cache: "no-store", headers: range ? { range } : {}, signal: req.signal });
  } catch {
    return new Response("Chưa kết nối được backend.", { status: 503 });
  }
  if (!res.ok || !res.body) return new Response("Không có tệp này.", { status: res.status === 429 || res.status === 416 ? res.status : 404 });
  const headers = new Headers({ "Cache-Control": res.headers.get("cache-control") ?? "private, max-age=300" });
  for (const h of CHUYEN_TIEP) {
    const v = res.headers.get(h);
    if (v) headers.set(h, v);
  }
  return new Response(res.body, { status: res.status, headers });
}
