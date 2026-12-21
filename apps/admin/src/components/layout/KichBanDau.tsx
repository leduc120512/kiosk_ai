"use client";

/**
 * Thẻ script chạy ngay khi trình duyệt đọc HTML (đặt sáng tối, thu cột trước lần vẽ đầu, không nháy).
 * Phía trình duyệt đổi type sang text/plain để React không cảnh báo khi vẽ lại (theo hướng dẫn "Preventing Flash" của Next 16).
 */
export function KichBanDau({ html }: { html: string }) {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
