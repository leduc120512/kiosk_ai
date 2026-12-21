import type { KemForm } from "@kiosk-ai/shared/types";
import { O_BAY, O_MO_FORM } from "@kiosk-ai/shared/utils";

/** Thông tin kèm theo khi gửi form (trang đang xem, ô đồng ý, ô bẫy, mốc mở form của `OBay`). Chỉ gọi ở trình duyệt. */
export function kemForm(form: HTMLFormElement, nguon?: KemForm["nguon"]): KemForm {
  const d = new FormData(form);
  const bay = d.get(O_BAY);
  return {
    nguon,
    trang: window.location.pathname,
    dongY: d.get("dongY") === "on",
    moLuc: Number(d.get(O_MO_FORM)) || undefined,
    bay: typeof bay === "string" ? bay : "",
  };
}
