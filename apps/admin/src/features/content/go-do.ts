/*
 * Bản sao chữ gõ dở, giữ trên trình duyệt này: đóng nhầm tab, hết phiên, máy tắt giữa chừng thì lần sau mở lại vẫn lấy được.
 * Chỉ giữ chữ CHƯA lưu; lưu xong là xoá. Quá 7 ngày thì bỏ.
 */
const TIEN_TO = "kiosk-go-do:";
const HAN = 7 * 24 * 60 * 60 * 1000;

export interface GoDo {
  id: string;
  chu: string;
  /** Chữ lúc bắt đầu sửa, để biết chỗ này sau đó có bị sửa ở nơi khác không. */
  nen?: string;
}

export function ghiGoDo(id: string, chu: string, nen: string) {
  try {
    localStorage.setItem(TIEN_TO + id, JSON.stringify({ chu, nen, luc: Date.now() }));
  } catch {
    // Trình duyệt chặn hoặc đầy bộ nhớ: không có bản sao, việc lưu bình thường vẫn chạy.
  }
}

export function xoaGoDo(id: string) {
  try {
    localStorage.removeItem(TIEN_TO + id);
  } catch {
    // Như trên.
  }
}

/** Các ô của trang này còn chữ gõ dở khác với chữ đang có (`dangCo`: mã ô → chữ). Bản cũ, bản trùng thì xoá luôn. */
export function docGoDo(dangCo: Map<string, string>): GoDo[] {
  const ra: GoDo[] = [];
  try {
    for (const [id, co] of dangCo) {
      const tho = localStorage.getItem(TIEN_TO + id);
      if (!tho) continue;
      const { chu, nen, luc } = JSON.parse(tho) as { chu?: unknown; nen?: unknown; luc?: unknown };
      if (typeof chu !== "string" || typeof luc !== "number" || chu === co || Date.now() - luc > HAN) xoaGoDo(id);
      else ra.push({ id, chu, nen: typeof nen === "string" ? nen : undefined });
    }
  } catch {
    return ra;
  }
  return ra;
}
