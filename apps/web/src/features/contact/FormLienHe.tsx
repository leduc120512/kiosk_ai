"use client";

import { useState, type FormEvent } from "react";
import { LoiApi } from "@kiosk-ai/shared/services";
import type { KetQuaGuiTuVan } from "@kiosk-ai/shared/types";
import { LIEN_HE_TOI_DA } from "@kiosk-ai/shared/utils";
import { LOP_O_NHAP } from "@/components/ui/lop-o-nhap";
import { NutBam } from "@/components/ui/NutBam";
import { OBay } from "@/components/ui/OBay";
import { ODongY, OForm } from "@/components/ui/OForm";
import { useKiemForm } from "@/hooks/useKiemForm";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { guiDuLieu } from "@/lib/gui-du-lieu";
import { kemForm } from "@/lib/kem-form";
import { ChonNhuCau } from "./ChonNhuCau";

/**
 * Ô nhập của form này: mobile chữ nhỏ hơn web 20% (chốt 17/12/2026).
 * iPhone tự phóng to trang khi chạm vào ô có chữ dưới 16px, nên riêng máy đó chữ gõ vào giữ 16px, chữ gợi ý vẫn nhỏ.
 */
const LOP_O = cn(
  LOP_O_NHAP,
  "min-h-10 px-2.5 text-[0.8rem] font-normal placeholder:text-[0.8rem] supports-[-webkit-touch-callout:none]:text-[length:max(1rem,16px)]",
  "sm:min-h-11 sm:px-3 sm:text-base sm:font-medium sm:placeholder:text-base",
);

/** Nhãn trên ô nhập. */
const LOP_NHAN = "grid min-w-0 gap-1.25 text-[0.7rem] font-medium text-txt sm:gap-1.5 sm:text-sm";

/**
 * Form nhận tư vấn (CSR). `trongHop`: dùng trong popup, bỏ khung thẻ (popup đã có khung).
 * Gửi về backend (/website/cong/lien-he) kèm trang đang xem, ô đồng ý, ô bẫy chống bot. Nguồn tĩnh thì báo thật là chưa gửi.
 */
export function FormLienHe({ trongHop = false }: { trongHop?: boolean }) {
  const { loi, suKien, kiem } = useKiemForm(async () => (await import("@kiosk-ai/shared/schema")).kiemYeuCauTuVan);
  /** Câu báo khi gửi không được (mạng, máy chủ). Lỗi từng ô nằm ở `loi`. */
  const [loiGui, setLoiGui] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const [ketQua, setKetQua] = useState<KetQuaGuiTuVan | null>(null);

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoiGui("");
    setDangGui(true);
    try {
      const duLieu = await kiem(form);
      if (duLieu) setKetQua(await guiDuLieu.guiYeuCauTuVan(duLieu, kemForm(form, trongHop ? "popup-lien-he" : "form-lien-he")));
    } catch (err: unknown) {
      setLoiGui(err instanceof LoiApi && err.trangThai < 500 ? err.message : chu("Chưa gửi được, bạn thử lại sau ít phút."));
    } finally {
      setDangGui(false);
    }
  }

  if (ketQua) {
    return (
      <div role="status" className={cn("grid content-center justify-items-start gap-3 bg-white", trongHop ? "p-0" : "rounded-2xl p-10 shadow-xl")}>
        <p className="text-lg font-semibold">{chu("Đã nhận yêu cầu tư vấn")}</p>
        <p className="text-txt">{chu("Chuyên viên sẽ gọi lại cho bạn trong ngày làm việc.")}</p>
        {ketQua.maYeuCau ? <p className="text-sm text-mute">{chu("Mã yêu cầu: {ma}", { ma: ketQua.maYeuCau })}</p> : null}
        <NutBam kieu="vien" onClick={() => setKetQua(null)}>
          {chu("Gửi yêu cầu khác")}
        </NutBam>
      </div>
    );
  }

  return (
    <form
      // Khối liên hệ trên mobile trỏ tới đây. Popup dùng chung form nên không đặt id, tránh trùng.
      id={trongHop ? undefined : "form-lien-he"}
      onSubmit={gui}
      {...suKien}
      noValidate
      className={cn("grid gap-3 bg-white sm:gap-4", !trongHop && "bong-the rounded-[0.48125rem] border border-line p-4.5 sm:rounded-2xl sm:p-8 sm:shadow-xl")}
    >
      <div>
        <h3 className="text-[0.9rem] sm:text-lg">{chu("Nhận tư vấn miễn phí")}</h3>
        <p className="mt-1 text-[0.7rem] text-mute sm:text-sm">{chu("Chuyên viên sẽ gọi lại cho bạn trong ngày làm việc.")}</p>
      </div>
      {/* Web: họ tên và số điện thoại chung hàng. Mobile: số điện thoại và công ty chung hàng. */}
      <div className="grid grid-cols-2 gap-3 sm:gap-y-4">
        <OForm ten="hoTen" nhan={chu("Họ và tên")} batBuoc loi={loi.hoTen} className={cn(LOP_NHAN, "col-span-2 content-start sm:col-span-1")}>
          {(o) => <input {...o} maxLength={LIEN_HE_TOI_DA.hoTen} autoComplete="name" placeholder={chu("Nguyễn Văn A")} className={LOP_O} />}
        </OForm>
        <OForm ten="soDienThoai" nhan={chu("Số điện thoại")} batBuoc loi={loi.soDienThoai} className={cn(LOP_NHAN, "content-start")}>
          {(o) => <input {...o} maxLength={LIEN_HE_TOI_DA.soDienThoai} inputMode="tel" autoComplete="tel" placeholder={chu("09xx xxx xxx")} className={LOP_O} />}
        </OForm>
        <OForm ten="congTy" nhan={chu("Công ty, cơ quan")} loi={loi.congTy} className={cn(LOP_NHAN, "content-start sm:col-span-2")}>
          {(o) => <input {...o} maxLength={LIEN_HE_TOI_DA.congTy} autoComplete="organization" placeholder={chu("Tên đơn vị")} className={LOP_O} />}
        </OForm>
      </div>
      <ChonNhuCau />
      <OForm ten="moTa" nhan={chu("Nhu cầu của bạn")} loi={loi.moTa} className={LOP_NHAN}>
        {(o) => (
          <textarea
            {...o}
            maxLength={LIEN_HE_TOI_DA.moTa}
            rows={2}
            placeholder={chu("Ví dụ: muốn có trợ lý AI trả lời khách trên website công ty")}
            className={cn(LOP_O, "py-2.5 sm:min-h-24")}
          />
        )}
      </OForm>
      <ODongY loi={loi.dongY} className="text-[0.6875rem] sm:text-sm">
        {chu("Tôi đồng ý để Kiosk AI dùng thông tin này để liên hệ tư vấn.")}{" "}
        <a href="/bao-ve-du-lieu-ca-nhan" target="_blank" rel="noopener" className="text-brand underline-offset-2 hover:underline">
          {chu("Xem chính sách")}
        </a>
      </ODongY>
      {loiGui ? (
        <p role="alert" className="text-[0.7rem] text-loi sm:text-sm">
          {loiGui}
        </p>
      ) : null}
      <OBay />
      <NutBam type="submit" disabled={dangGui} className="min-h-10.5 w-full text-[0.8rem] sm:min-h-12 sm:text-base">
        {dangGui ? chu("Đang gửi...") : chu("Gửi yêu cầu tư vấn")}
      </NutBam>
      <p className="text-center text-[0.6875rem] text-mute sm:text-xs">{chu("Thông tin chỉ dùng để liên hệ tư vấn.")}</p>
    </form>
  );
}
