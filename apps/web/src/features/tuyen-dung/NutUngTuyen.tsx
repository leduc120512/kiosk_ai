"use client";

import type { ComponentProps } from "react";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { NutBam } from "@/components/ui/NutBam";

/** Nút mở hộp ứng tuyển. Không truyền `viTri` là gửi hồ sơ chung. */
export function NutUngTuyen({ viTri = "", ...conLai }: Omit<ComponentProps<typeof NutBam>, "onClick"> & { viTri?: string }) {
  const batUngTuyen = useGiaoDienStore((s) => s.batUngTuyen);
  return <NutBam aria-haspopup="dialog" onClick={() => batUngTuyen(viTri)} {...conLai} />;
}
