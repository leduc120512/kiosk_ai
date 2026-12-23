"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { chuTroLy } from "@kiosk-ai/shared/data";
import { NHU_CAU_TU_VAN, type FormSoTroLy, type NhuCauTuVan } from "@kiosk-ai/shared/types";
import { dienMau, LIEN_HE_TOI_DA } from "@kiosk-ai/shared/utils";
import { OBay } from "@/components/ui/OBay";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { kemForm } from "@/lib/kem-form";
import { ID_O_NHAP } from "./hang-so";
import { guiSoDienThoai } from "./tro-ly";

/** Id ô số điện thoại của form trong tin `id`: khung chat đưa focus vào đây khi form vừa hiện. */
export const idOSo = (id: string) => `so-${id}`;

const LOP_O =
  "min-h-10 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-base text-ink placeholder:text-cham focus:border-brand focus:ring-3 focus:ring-brand/15 focus:outline-none aria-invalid:border-loi sm:text-sm";

/**
 * Form để lại số điện thoại nằm trong bong bóng của trợ lý: số (bắt buộc), tên (không bắt buộc), cần tư vấn về (chọn sẵn theo chủ đề).
 * Gửi qua đúng đường của form liên hệ (xem `guiSoDienThoai`). Gửi xong thu thành dòng "Đã gửi số 09xx xxx 678".
 */
export function FormSoDienThoai({ id, form }: { id: string; form: FormSoTroLy }) {
  const [so, setSo] = useState(form.soGoiY ?? "");
  const [ten, setTen] = useState("");
  const [nhuCau, setNhuCau] = useState<NhuCauTuVan>(form.nhuCau);
  const [loi, setLoi] = useState("");
  const [dangGui, setDangGui] = useState(false);
  const oSo = useRef<HTMLInputElement>(null);
  const { form: CHU } = chuTroLy();

  // Có lỗi: đưa con trỏ về ô số (sau khi form hết khoá).
  useEffect(() => {
    if (loi && !dangGui) oSo.current?.focus({ preventScroll: true });
  }, [loi, dangGui]);

  if (form.daGui) {
    return (
      <p className="mt-2 flex items-center gap-2 rounded-lg bg-thanh-cong-nhat px-3 py-2 text-[0.8125rem] font-semibold text-thanh-cong-dam">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 flex-none fill-none stroke-current stroke-[2.6] [stroke-linecap:round] [stroke-linejoin:round]">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        {dienMau(CHU.daGui, { so: form.daGui })}
      </p>
    );
  }

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const kem = kemForm(e.currentTarget, "tro-ly");
    if (!kem.dongY) return setLoi(chu("Bạn cần đồng ý để chuyên viên gọi lại."));
    setLoi("");
    setDangGui(true);
    const ketQua = await guiSoDienThoai(id, { soDienThoai: so, hoTen: ten, nhuCau }, kem);
    setDangGui(false);
    if (ketQua) setLoi(ketQua);
    // Gửi xong form thu lại: focus về ô hỏi để khách hỏi tiếp trợ lý.
    else document.getElementById(ID_O_NHAP)?.focus({ preventScroll: true });
  }

  const idLoi = `loi-${id}`;
  return (
    <form onSubmit={gui} noValidate aria-label={CHU.tieuDe} className="mt-2.5 border-t border-line pt-2.5">
      {/* Đang gửi: khoá cả form (fieldset disabled), tránh bấm gửi hai lần. */}
      <fieldset disabled={dangGui} className="grid gap-2">
        <div className="grid gap-1">
          <label htmlFor={idOSo(id)} className="font-tieu-de text-xs font-medium text-txt">
            {CHU.nhanSo}
          </label>
          <input
            ref={oSo}
            id={idOSo(id)}
            name="soDienThoai"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={LIEN_HE_TOI_DA.soDienThoai}
            aria-required="true"
            aria-invalid={loi ? true : undefined}
            aria-describedby={loi ? idLoi : undefined}
            placeholder={CHU.goiYSo}
            value={so}
            onChange={(e) => {
              setSo(e.target.value);
              if (loi) setLoi("");
            }}
            className={LOP_O}
          />
          {loi ? (
            <p id={idLoi} role="alert" className="text-xs text-loi">
              {loi}
            </p>
          ) : null}
        </div>
        <div className="grid gap-1">
          <label htmlFor={`ten-${id}`} className="font-tieu-de text-xs font-medium text-txt">
            {CHU.nhanTen}
          </label>
          <input
            id={`ten-${id}`}
            name="hoTen"
            autoComplete="name"
            maxLength={LIEN_HE_TOI_DA.hoTen}
            placeholder={CHU.goiYTen}
            value={ten}
            onChange={(e) => setTen(e.target.value)}
            className={LOP_O}
          />
        </div>
        <div className="grid gap-1">
          <label htmlFor={`nc-${id}`} className="font-tieu-de text-xs font-medium text-txt">
            {CHU.nhanNhuCau}
          </label>
          <select id={`nc-${id}`} name="nhuCau" value={nhuCau} onChange={(e) => setNhuCau(e.target.value as NhuCauTuVan)} className={cn(LOP_O, "pr-8")}>
            {NHU_CAU_TU_VAN.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="mt-0.5 min-h-10 rounded-full bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-dam disabled:bg-cham"
        >
          {dangGui ? CHU.dangGui : CHU.gui}
        </button>
        <label className="flex cursor-pointer items-start gap-2 text-[0.6875rem] text-txt">
          <input name="dongY" type="checkbox" required className="mt-px size-3.5 flex-none accent-brand" />
          {chu("Tôi đồng ý để Kiosk AI dùng số này để gọi lại tư vấn.")}
        </label>
        <OBay />
        <p className="text-[0.6875rem] text-mute">{CHU.ghiChu}</p>
      </fieldset>
    </form>
  );
}
