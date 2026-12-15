"use client";

import Link from "next/link";
import type { MucMenu } from "@kiosk-web/shared/types";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";

/**
 * Link ở footer. Mục `dangPhatTrien` (trang chưa làm): không chuyển trang, hiện thông báo.
 * Tách thành client nhỏ để Footer vẫn render ở server.
 * prefetch={false}: footer nhiều link, ít người bấm, có trang chưa làm, nên không tải sẵn.
 */
export function LienKetFooter({ muc, className }: { muc: MucMenu; className?: string }) {
  const hienThongBao = useGiaoDienStore((s) => s.hienThongBao);
  return (
    <Link
      href={muc.duongDan}
      prefetch={false}
      className={className}
      onClick={(e) => {
        if (!muc.dangPhatTrien) return;
        e.preventDefault();
        hienThongBao(`Trang "${muc.nhan}" đang được hoàn thiện, mời bạn quay lại sau.`);
      }}
    >
      {muc.nhan}
    </Link>
  );
}
