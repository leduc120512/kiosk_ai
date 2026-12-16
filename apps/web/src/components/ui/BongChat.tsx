import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface BongChatProps {
  children: ReactNode;
  /** true: câu của người dùng, nằm bên phải, nền tối. */
  cuaToi?: boolean;
  /** Thứ tự hiện trong KhiHien. */
  tt?: number;
  className?: string;
}

/** Một bong bóng chat trong hình minh hoạ. */
export function BongChat({ children, cuaToi = false, tt = 0, className }: BongChatProps) {
  return (
    <p
      style={{ "--tt": tt } as CSSProperties}
      className={cn(
        "hien-lan max-w-[90%] rounded-2xl border px-3.5 py-2.5 text-sm leading-normal",
        cuaToi ? "justify-self-end rounded-br-md border-ink bg-ink text-white" : "justify-self-start rounded-bl-md border-line bg-white text-ink",
        className,
      )}
    >
      {children}
    </p>
  );
}
