import { revalidatePath } from "next/cache";
import { LAM_MOI_KHOA_DEV } from "@kiosk-ai/shared/utils";

/**
 * Backend gọi sau mỗi lần sửa ở trang quản trị: làm mới mọi trang (ISR) ngay, không chờ hết nhịp.
 * Khoá ở header `x-lam-moi-khoa`, cùng giá trị LAM_MOI_KHOA của backend. Máy dev chưa khai thì dùng khoá dev.
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  const khoa = process.env.LAM_MOI_KHOA || (process.env.NODE_ENV === "production" ? "" : LAM_MOI_KHOA_DEV);
  if (!khoa || req.headers.get("x-lam-moi-khoa") !== khoa) return Response.json({ error: { code: "UNAUTHORIZED", message: "Sai khoá." } }, { status: 401 });
  revalidatePath("/", "layout");
  return Response.json({ data: { daLamMoi: true } });
}
