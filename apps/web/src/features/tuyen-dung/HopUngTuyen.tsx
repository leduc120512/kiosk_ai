"use client";

import { useEffect } from "react";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import type { ViTriTuyenDung } from "@kiosk-web/shared/types";
import { HopThoai } from "@/components/ui/HopThoai";
import { khiRanh } from "@/lib/khi-ranh";
import { taiSau } from "@/lib/tai-sau";

const ID_TIEU_DE = "ung-tuyen";

/** Form ứng tuyển (kèm ô chọn, kiểm tệp CV) không nằm trong JS lúc vào trang: tải trước khi trình duyệt rảnh, hoặc khi rê chuột, focus vào NutUngTuyen. */
const { tai: taiFormUngTuyen, TaiSau: FormUngTuyen } = taiSau(() => import("./FormUngTuyen").then((m) => m.FormUngTuyen), KhungCho);
export { taiFormUngTuyen };

/** Hộp ứng tuyển, mở bằng `batUngTuyen` từ bất kỳ nút nào trên trang. */
export function HopUngTuyen({ ds }: { ds: Pick<ViTriTuyenDung, "id" | "ten">[] }) {
  const viTri = useGiaoDienStore((s) => s.ungTuyen);
  const tat = useGiaoDienStore((s) => s.tatUngTuyen);
  useEffect(() => khiRanh(() => void taiFormUngTuyen()), []);
  return (
    <HopThoai mo={viTri !== null} tat={tat} idTieuDe={ID_TIEU_DE}>
      <FormUngTuyen ds={ds} viTriDau={viTri ?? ""} idTieuDe={ID_TIEU_DE} dong={tat} />
    </HopThoai>
  );
}

/** Khung chờ cỡ gần bằng form, để hộp không giật cao lên khi form tải xong (thường rất ngắn). */
function KhungCho() {
  return (
    <div aria-busy="true" className="grid gap-4">
      <span className="h-7 w-1/2 rounded-lg bg-soft motion-safe:animate-pulse" />
      {["h-11", "h-11", "h-11", "h-24", "h-12"].map((cao, i) => (
        <span key={i} className={`${cao} rounded-xl bg-soft motion-safe:animate-pulse`} />
      ))}
    </div>
  );
}
