import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface KhoiProps {
  id?: string;
  children: ReactNode;
  className?: string;
}

/** Một section trang, có khoảng đệm dọc chuẩn và khung giữa. Nền xám, trắng tự xen kẽ theo thứ tự (`xen-ke` trong globals.css). */
export function Khoi({ id, children, className }: KhoiProps) {
  return (
    <section id={id} className={cn("xen-ke py-10 sm:py-20", className)}>
      <div className="khung">{children}</div>
    </section>
  );
}
