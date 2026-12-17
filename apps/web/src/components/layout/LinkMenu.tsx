"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { khiBamLinkLoc } from "@/lib/ghi-link";

/** Chữ một mục menu ngang, gạch chân chạy ra khi rê chuột. */
export const LOP_LINK_MENU =
  "relative py-1.5 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform hover:text-ink hover:after:scale-x-100";

interface LinkMenuProps {
  nhan: string;
  duongDan: string;
  khiBam?: () => void;
  /** Bảng đổ xuống của mục này đang mở. */
  dangMo?: boolean;
}

/** Một mục menu ngang ở header, có gạch chân khi đang ở trang đó (kể cả trang con). */
export function LinkMenu({ nhan, duongDan, khiBam, dangMo }: LinkMenuProps) {
  const hienTai = usePathname();
  const dangXem = hienTai === duongDan || hienTai.startsWith(`${duongDan}/`);
  return (
    <Link
      href={duongDan}
      aria-current={dangXem ? (hienTai === duongDan ? "page" : "true") : undefined}
      onClick={(e) => {
        khiBam?.();
        khiBamLinkLoc(e, duongDan);
      }}
      className={cn(LOP_LINK_MENU, (dangXem || dangMo) && "text-ink after:scale-x-100")}
    >
      {nhan}
    </Link>
  );
}
