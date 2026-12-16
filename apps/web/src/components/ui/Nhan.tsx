import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Nhãn nhỏ hình viên thuốc, chữ xanh. */
export function Nhan({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center justify-self-start rounded-full bg-brand-nhat px-3 py-0.75 font-tieu-de text-[0.8125rem] font-semibold text-brand", className)}>
      {children}
    </span>
  );
}
