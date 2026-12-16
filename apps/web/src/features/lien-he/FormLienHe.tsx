"use client";

import { useState, type FormEvent } from "react";
import { kiemTraYeuCauTuVan } from "@kiosk-web/shared/utils";
import { LOP_O_NHAP } from "@/components/ui/lop-o-nhap";
import { NutBam } from "@/components/ui/NutBam";
import { cn } from "@/lib/cn";
import { guiDuLieu } from "@/lib/gui-du-lieu";
import { ChonNhuCau } from "./ChonNhuCau";

/**
 * Form nhận tư vấn (CSR). `trongHop`: dùng trong popup, bỏ khung thẻ (popup đã có khung).
 * Data tĩnh: nguồn tĩnh chỉ báo đã nhận. Có backend thì tự gửi lên API.
 */
export function FormLienHe({ trongHop = false }: { trongHop?: boolean }) {
  const [loi, setLoi] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const [daGui, setDaGui] = useState(false);

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const kt = kiemTraYeuCauTuVan(Object.fromEntries(new FormData(e.currentTarget)));
    if (!kt.hopLe) return setLoi(kt.loi);
    setLoi("");
    setDangGui(true);
    try {
      await guiDuLieu.guiYeuCauTuVan(kt.duLieu);
      setDaGui(true);
    } catch {
      setLoi("Chưa gửi được, bạn thử lại sau ít phút.");
    } finally {
      setDangGui(false);
    }
  }

  if (daGui) {
    return (
      <div className={cn("grid content-center justify-items-start gap-3 bg-white", trongHop ? "p-0" : "rounded-2xl p-10 shadow-xl")}>
        <p className="text-lg font-semibold">Đã nhận yêu cầu tư vấn</p>
        <p className="text-txt">Chuyên viên sẽ gọi lại cho bạn trong ngày làm việc.</p>
        <NutBam kieu="vien" onClick={() => setDaGui(false)}>
          Gửi yêu cầu khác
        </NutBam>
      </div>
    );
  }

  return (
    <form
      // Khối liên hệ trên mobile trỏ tới đây. Popup dùng chung form nên không đặt id, tránh trùng.
      id={trongHop ? undefined : "form-lien-he"}
      onSubmit={gui}
      noValidate
      className={cn("grid gap-3.5 bg-white sm:gap-4", !trongHop && "bong-the rounded-[0.48125rem] border border-line p-4.5 sm:rounded-2xl sm:p-8 sm:shadow-xl")}
    >
      <div>
        <h3 className="text-lg">Nhận tư vấn miễn phí</h3>
        <p className="mt-1 text-sm text-mute">Chuyên viên sẽ gọi lại cho bạn trong ngày làm việc.</p>
      </div>
      {/* Web: họ tên và số điện thoại chung hàng. Mobile: số điện thoại và công ty chung hàng. */}
      <div className="grid grid-cols-2 gap-3 sm:gap-y-4">
        <label className="col-span-2 grid min-w-0 sm:col-span-1 gap-1.5 text-sm font-medium text-txt">
          Họ và tên
          <input name="hoTen" required autoComplete="name" placeholder="Nguyễn Văn A" className={LOP_O_NHAP} />
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm font-medium text-txt">
          Số điện thoại
          <input name="soDienThoai" required inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" className={LOP_O_NHAP} />
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm font-medium text-txt sm:col-span-2">
          Công ty, cơ quan
          <input name="congTy" autoComplete="organization" placeholder="Tên đơn vị" className={LOP_O_NHAP} />
        </label>
      </div>
      <ChonNhuCau />
      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-txt">
        Nhu cầu của bạn
        <textarea
          name="moTa"
          rows={2}
          placeholder="Ví dụ: muốn có trợ lý AI trả lời khách trên website công ty"
          className={`${LOP_O_NHAP} py-2.5 sm:min-h-24`}
        />
      </label>
      {loi ? (
        <p className="text-sm text-loi" aria-live="polite">
          {loi}
        </p>
      ) : null}
      <NutBam type="submit" disabled={dangGui} className="min-h-12 w-full text-base">
        {dangGui ? "Đang gửi..." : "Gửi yêu cầu tư vấn"}
      </NutBam>
      <p className="text-center text-xs text-mute">Thông tin chỉ dùng để liên hệ tư vấn.</p>
    </form>
  );
}
