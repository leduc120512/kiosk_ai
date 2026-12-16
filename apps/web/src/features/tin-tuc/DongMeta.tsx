import { dinhDangNgay } from "@kiosk-web/shared/utils";
import type { BaiViet } from "@kiosk-web/shared/types";
import { cn } from "@/lib/cn";

interface DongMetaProps {
  b: Pick<BaiViet, "chuDe" | "ngayDang" | "phutDoc">;
  gon?: boolean;
  className?: string;
}

/** Dòng chủ đề, ngày đăng, thời gian đọc. `gon`: mobile bỏ thời gian đọc cho vừa một dòng. */
export function DongMeta({ b, gon = false, className }: DongMetaProps) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-3.5 gap-y-0.5 text-[0.8125rem] text-mute", className)}>
      <b className="font-semibold text-brand">{b.chuDe}</b>
      <time dateTime={b.ngayDang}>{dinhDangNgay(b.ngayDang)}</time>
      <span className={gon ? "hidden sm:inline" : undefined}>{b.phutDoc} phút đọc</span>
    </p>
  );
}
