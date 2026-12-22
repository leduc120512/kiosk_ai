"use client";

/** Ô chọn ngày hoặc giờ: bấm vào đâu trong ô cũng xổ lịch (mặc định trình duyệt chỉ xổ khi bấm đúng biểu tượng). Vẫn gõ được. */
export function ONgay({ kieu = "date", className = "", ...o }: { kieu?: "date" | "time" } & Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      {...o}
      type={kieu}
      className={`${className} cursor-pointer tabular-nums`}
      onClick={(e) => {
        try {
          e.currentTarget.showPicker();
        } catch {
          // Trình duyệt cũ, ô đang khoá: vẫn gõ tay hoặc bấm biểu tượng được.
        }
      }}
    />
  );
}
