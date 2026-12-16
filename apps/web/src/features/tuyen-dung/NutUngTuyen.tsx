"use client";

import type { ComponentProps } from "react";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { NutBam } from "@/components/ui/NutBam";
import { taiFormUngTuyen } from "./HopUngTuyen";

/** Nút mở hộp ứng tuyển. Không truyền `viTri` là gửi hồ sơ chung. Rê chuột, focus thì tải trước form. */
export function NutUngTuyen({ viTri = "", ...conLai }: Omit<ComponentProps<typeof NutBam>, "onClick"> & { viTri?: string }) {
  const batUngTuyen = useGiaoDienStore((s) => s.batUngTuyen);
  return (
    <NutBam
      aria-haspopup="dialog"
      onClick={() => batUngTuyen(viTri)}
      onPointerEnter={() => void taiFormUngTuyen()}
      onFocus={() => void taiFormUngTuyen()}
      {...conLai}
    />
  );
}
