/**
 * Chạy `viec` khi trình duyệt rảnh, sau khi trang đã chạy. Dùng để tải trước code của popup:
 * không làm chậm lúc vào trang, mà lúc bấm thì code đã có sẵn nên mở ngay. Trả về hàm huỷ, dùng thẳng trong useEffect.
 */
export function khiRanh(viec: () => void): () => void {
  // Safari cũ chưa có requestIdleCallback.
  if (typeof window.requestIdleCallback !== "function") {
    const hen = setTimeout(viec, 1200);
    return () => clearTimeout(hen);
  }
  const id = window.requestIdleCallback(viec, { timeout: 2500 });
  return () => window.cancelIdleCallback(id);
}
