"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

/** Một mục menu ngang ở header, có gạch chân khi đang ở trang đó (kể cả trang con). */
export function LinkMenu({ nhan, duongDan }: { nhan: string; duongDan: string }) {
  const hienTai = usePathname();
  const dangXem = hienTai === duongDan || hienTai.startsWith(`${duongDan}/`);
  return (
    <Link
      href={duongDan}
      aria-current={dangXem ? (hienTai === duongDan ? "page" : "true") : undefined}
      className={cn(
        "relative py-1.5 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform hover:text-ink hover:after:scale-x-100",
        dangXem && "text-ink after:scale-x-100",
      )}
    >
      {nhan}
    </Link>
  );
}
