import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface NutGoiYProps {
  children: ReactNode;
  /** Nút chọn (bật/tắt): true là đang chọn, tô màu và báo aria-pressed. Bỏ trống: nút hành động (vd gửi câu hỏi mẫu). */
  dangChon?: boolean;
  onClick: () => void;
  /** Đặt trên nền tối (khối mô hình AI riêng). */
  nenToi?: boolean;
  /** Tên đích cho con trỏ của hướng dẫn tự chạy (data-hd, xem HuongDan). */
  hd?: string;
  className?: string;
}

/** Nút nhỏ trong hình minh hoạ (câu hỏi mẫu, lựa chọn) để khách bấm thử. Bàn phím dùng được, có viền focus. */
export function NutGoiY({ children, dangChon, onClick, nenToi = false, hd, className }: NutGoiYProps) {
  return (
    <button
      type="button"
      data-hd={hd}
      aria-pressed={dangChon}
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-left text-xs leading-snug transition-colors focus-visible:outline-offset-1 motion-reduce:transition-none",
        nenToi
          ? dangChon
            ? "border-white bg-white font-medium text-ink"
            : "border-white/25 text-white/85 hover:bg-white/10"
          : dangChon
            ? "border-brand bg-brand-nhat font-medium text-brand"
            : "border-line bg-white text-txt hover:border-brand-vien hover:text-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Cửa sổ phần mềm giả trong hình minh hoạ: thanh tiêu đề ba chấm và nội dung. */
export function CuaSo({ ten, children, className }: { ten?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("w-full overflow-hidden rounded-2xl border border-line bg-white shadow-2xl shadow-ink/15", className)}>
      {ten ? (
        <div className="flex items-center gap-1.5 border-b border-line px-3.5 py-2.5 text-xs text-mute">
          {[0, 1, 2].map((i) => (
            <i key={i} className="size-2.25 rounded-full bg-line" />
          ))}
          <span className="ml-2">{ten}</span>
        </div>
      ) : null}
      {children}
    </div>
  );
}
