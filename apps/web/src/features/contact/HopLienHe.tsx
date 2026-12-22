"use client";

import { useEffect, useRef } from "react";
import { useGiaoDienStore } from "@/stores";
import { coSoGoi, laySite } from "@kiosk-ai/shared/utils";
import { chu, chuNoi } from "@/lib/chu";
import { FormLienHe } from "./FormLienHe";

/**
 * Popup "Nhận tư vấn" (CSR). Mở khi bấm nút liên hệ mà form ở xa hoặc ở trang khác
 * (CuonMuot chặn link "#lien-he"), hoặc từ cụm nút nổi CtaNoi.
 * Một cột, tiết chế: form + dải thông tin hotline, giờ làm việc ở đáy. Không cột trang trí.
 * Dùng <dialog> có sẵn: khoá focus, Esc để đóng, nằm trên cùng (top layer).
 * Form bên trong có h3, không thêm heading nào để trang vẫn chỉ một h1.
 */
export function HopLienHe() {
  const mo = useGiaoDienStore((s) => s.moLienHe);
  const tat = useGiaoDienStore((s) => s.tatLienHe);
  const hop = useRef<HTMLDialogElement>(null);
  const { hotline, gioLamViec } = laySite().lienHe;

  useEffect(() => {
    const d = hop.current;
    if (!d) return;
    if (mo && !d.open) d.showModal();
    if (!mo && d.open) d.close();
  }, [mo]);

  return (
    <dialog
      ref={hop}
      aria-label={chu("Nhận tư vấn miễn phí")}
      onClose={tat}
      onClick={(e) => e.target === hop.current && tat()}
      className="hop-hien m-auto max-h-[calc(100svh-2rem)] w-[min(36rem,calc(100%-2rem))] overflow-auto rounded-2xl p-0 shadow-2xl backdrop:bg-ink/50"
    >
      <div className="relative px-6 pt-8 pb-7 sm:px-9">
        <button
          type="button"
          onClick={tat}
          aria-label={chu("Đóng")}
          className="absolute top-4 right-4 grid size-9 place-items-center rounded-full text-mute transition hover:bg-soft hover:text-ink"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <FormLienHe trongHop />
      </div>
      {coSoGoi(hotline) || gioLamViec[0] ? (
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line bg-soft px-6 py-4 text-sm text-txt sm:px-9">
          {coSoGoi(hotline) ? <span>{chuNoi("Cần gấp? Gọi {hotline}", { hotline: <b className="font-semibold text-ink">{hotline}</b> })}</span> : null}
          {gioLamViec[0] ? <span className="text-mute">{gioLamViec[0]}</span> : null}
        </div>
      ) : null}
    </dialog>
  );
}
