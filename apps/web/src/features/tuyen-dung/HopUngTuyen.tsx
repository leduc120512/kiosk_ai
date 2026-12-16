"use client";

import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import type { ViTriTuyenDung } from "@kiosk-web/shared/types";
import { HopThoai } from "@/components/ui/HopThoai";
import { FormUngTuyen } from "./FormUngTuyen";

const ID_TIEU_DE = "ung-tuyen";

/** Hộp ứng tuyển, mở bằng `batUngTuyen` từ bất kỳ nút nào trên trang. */
export function HopUngTuyen({ ds }: { ds: Pick<ViTriTuyenDung, "id" | "ten">[] }) {
  const viTri = useGiaoDienStore((s) => s.ungTuyen);
  const tat = useGiaoDienStore((s) => s.tatUngTuyen);
  return (
    <HopThoai mo={viTri !== null} tat={tat} idTieuDe={ID_TIEU_DE}>
      <FormUngTuyen ds={ds} viTriDau={viTri ?? ""} idTieuDe={ID_TIEU_DE} dong={tat} />
    </HopThoai>
  );
}
