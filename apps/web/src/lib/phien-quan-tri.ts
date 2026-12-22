/*
 * Header web biết ai đang đăng nhập quản trị. Trang web dựng sẵn (ISR) nên chỉ biết được ở trình duyệt:
 * - App quản trị đặt cookie đánh dấu `kiosk_qt_co=1` (không phải bí mật, không vào được đâu) cạnh cookie phiên httpOnly.
 * - Có dấu thì hiện nút Quản trị ngay, rồi hỏi GET /quan-tri/phien để xác nhận. Khách thường không có dấu nên không gọi gì.
 */
const DUONG_PHIEN = "/quan-tri/phien";

export interface NguoiQuanTri {
  /** Rỗng khi máy chủ chưa trả lời. */
  ten: string;
}

export const coDauPhien = (): boolean => /(?:^|;\s*)kiosk_qt_co=1(?:;|$)/.test(document.cookie);

/** null: không còn đăng nhập. Máy chủ chưa trả lời được thì ném lỗi, nơi gọi giữ nguyên trạng thái đang có. */
export async function hoiPhien(): Promise<NguoiQuanTri | null> {
  const res = await fetch(DUONG_PHIEN, { cache: "no-store" });
  if (!res.ok) throw new Error(`phien ${res.status}`);
  return ((await res.json()) as { nguoi: NguoiQuanTri | null }).nguoi;
}

/** Đánh thức sẵn máy chủ lúc mở hộp đăng nhập, để bấm Đăng nhập đỡ phải chờ. Lỗi thì thôi. */
export function danhThucMayChu(): void {
  void fetch(DUONG_PHIEN, { cache: "no-store" }).catch(() => undefined);
}

export async function dangXuatQuanTri(): Promise<boolean> {
  try {
    return (await fetch(DUONG_PHIEN, { method: "DELETE", headers: { "content-type": "application/json" } })).ok;
  } catch {
    return false;
  }
}
