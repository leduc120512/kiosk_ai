import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface KhoiProps {
  id?: string;
  children: ReactNode;
  nenXam?: boolean;
  className?: string;
}

/** Một section trang, có khoảng đệm dọc chuẩn và khung giữa. */
export function Khoi({ id, children, nenXam = false, className }: KhoiProps) {
  return (
    <section id={id} className={cn("py-12 md:py-16 lg:py-20", nenXam && "bg-soft", className)}>
      <div className="khung">{children}</div>
    </section>
  );
}
