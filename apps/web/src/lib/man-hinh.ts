import { MEDIA_GIAO_DIEN_WEB } from "@kiosk-web/shared/utils";

/** Đang là giao diện web hay mobile, kể cả lúc Ctrl + zoom (thu-phong.ts). Cùng điều kiện với tiền tố `sm:` trong globals.css. */
export const laGiaoDienWeb = () => window.matchMedia(MEDIA_GIAO_DIEN_WEB).matches || document.documentElement.hasAttribute("data-phong");

/** Báo khi chuyển giữa web và mobile. Trả về hàm huỷ. */
export function ngheDoiGiaoDien(bao: () => void) {
  let cu = laGiaoDienWeb();
  const xem = () => {
    const moi = laGiaoDienWeb();
    if (moi === cu) return;
    cu = moi;
    bao();
  };
  window.addEventListener("resize", xem);
  return () => window.removeEventListener("resize", xem);
}
