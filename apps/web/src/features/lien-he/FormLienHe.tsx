"use client";

import { useState, type FormEvent } from "react";
import { kiemTraYeuCauTuVan } from "@kiosk-web/shared/utils";
import { NutBam } from "@/components/ui/NutBam";
import { cn } from "@/lib/cn";
import { duLieu } from "@/lib/du-lieu";
import { ChonNhuCau } from "./ChonNhuCau";

const lopO =
  "min-h-11 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-base text-ink placeholder:text-cham focus:border-brand focus:ring-3 focus:ring-brand/15 focus:outline-none";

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
      await duLieu.guiYeuCauTuVan(kt.duLieu);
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
        <p className="text-xl font-semibold">Đã nhận yêu cầu tư vấn</p>
        <p className="text-txt">Chuyên viên sẽ gọi lại cho bạn trong ngày làm việc.</p>
        <NutBam kieu="vien" onClick={() => setDaGui(false)}>
          Gửi yêu cầu khác
        </NutBam>
      </div>
    );
  }

  return (
    <form
      onSubmit={gui}
      noValidate
      className={cn("grid gap-4 bg-white", !trongHop && "rounded-2xl border border-line p-6 shadow-xl xsm:p-8")}
    >
      <div>
        <h3 className="text-xl">Nhận tư vấn miễn phí</h3>
        <p className="mt-1 text-sm text-mute">Chuyên viên sẽ gọi lại cho bạn trong ngày làm việc.</p>
      </div>
      <div className="grid gap-3 xsm:grid-cols-2">
        <label className="grid min-w-0 gap-1.5 text-sm font-medium text-txt">
          Họ và tên
          <input name="hoTen" required autoComplete="name" placeholder="Nguyễn Văn A" className={lopO} />
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm font-medium text-txt">
          Số điện thoại
          <input name="soDienThoai" required inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" className={lopO} />
        </label>
      </div>
      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-txt">
        Công ty, cơ quan
        <input name="congTy" autoComplete="organization" placeholder="Tên đơn vị của bạn" className={lopO} />
      </label>
      <ChonNhuCau />
      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-txt">
        Nhu cầu của bạn
        <textarea
          name="moTa"
          rows={3}
          placeholder="Ví dụ: muốn có trợ lý AI trả lời khách trên website công ty"
          className={`${lopO} py-2.5`}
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
