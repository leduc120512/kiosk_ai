import { O_BAY, O_MO_FORM } from "@kiosk-ai/shared/utils";

/**
 * Hai ô ẩn chống bot đặt trong mọi form gửi về backend (đọc bằng `kemForm`):
 * - Ô bẫy: người thật không thấy, không tab tới, trình đọc màn hình bỏ qua; bot điền vào là lộ.
 * - Mốc mở form: ghi lúc ô hiện lần đầu; gửi quá nhanh sau mốc này là bot.
 * Không dùng state: mốc ghi thẳng vào ô ẩn khi gắn vào trang.
 */
export function OBay() {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute -left-[625rem] h-px w-px overflow-hidden opacity-0">
        <label>
          Website
          <input name={O_BAY} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input
        type="hidden"
        name={O_MO_FORM}
        ref={(o) => {
          if (o && !o.value) o.value = String(Date.now());
        }}
      />
    </>
  );
}
