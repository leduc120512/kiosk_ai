"use client";

import Link from "next/link";
import type { MucMenu } from "@kiosk-ai/shared/types";
import { useGiaoDienStore } from "@kiosk-ai/shared/stores";
import { chu } from "@/lib/chu";

/**
 * Link ở footer. Mục `dangPhatTrien` (trang chưa làm): không chuyển trang, hiện thông báo.
 * Tách thành client nhỏ để Footer vẫn render ở server.
 * Trang có thật thì tải trước khi footer lọt vào màn (mặc định của Next) để bấm là sang ngay; trang chưa làm thì không.
 */
export function LienKetFooter({ muc, className }: { muc: MucMenu; className?: string }) {
  const hienThongBao = useGiaoDienStore((s) => s.hienThongBao);
  return (
    <Link
      href={muc.duongDan}
      prefetch={muc.dangPhatTrien ? false : undefined}
      className={className}
      onClick={(e) => {
        if (!muc.dangPhatTrien) return;
        e.preventDefault();
        hienThongBao(chu('Trang "{ten}" đang được hoàn thiện, mời bạn quay lại sau.', { ten: muc.nhan }));
      }}
    >
      {muc.nhan}
    </Link>
  );
}
