"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { NHU_CAU_TU_VAN } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

type ViTri = { left: number; top: number; width: number; height: number };

/**
 * Nhóm radio "Bạn quan tâm": một ô nền tối trượt từ lựa chọn cũ sang lựa chọn mới
 * (cả khi chip nằm ở dòng khác). Mobile: 2 dòng, chip tự giãn cho kín bề ngang (chốt 17/12/2026). Vẫn là radio thật nên FormData đọc được "nhuCau", bàn phím dùng mũi tên được.
 * Lần đo đầu không chạy transition để ô nền không bay từ góc vào.
 */
export function ChonNhuCau() {
  const [chon, setChon] = useState(0);
  const [vt, setVt] = useState<ViTri | null>(null);
  const [daDo, setDaDo] = useState(false);
  const khung = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const k = khung.current;
    if (!k) return;
    const doLai = () => {
      const chip = k.querySelectorAll<HTMLElement>("[data-chip]")[chon];
      if (!chip) return;
      setVt({ left: chip.offsetLeft, top: chip.offsetTop, width: chip.offsetWidth, height: chip.offsetHeight });
    };
    doLai();
    // Theo dõi cả từng chip: font tải xong thì chip đổi bề rộng mà khung không đổi.
    const ro = new ResizeObserver(doLai);
    ro.observe(k);
    k.querySelectorAll("[data-chip]").forEach((chip) => ro.observe(chip));
    return () => ro.disconnect();
  }, [chon]);

  useLayoutEffect(() => {
    if (vt && !daDo) requestAnimationFrame(() => setDaDo(true));
  }, [vt, daDo]);

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-[0.7rem] font-medium text-txt sm:mb-2 sm:text-sm">{chu("Bạn quan tâm")}</legend>
      <div ref={khung} className="relative flex flex-wrap gap-1.5 sm:gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "absolute rounded-lg bg-ink shadow-md shadow-ink/20",
            daDo && "transition-[left,top,width,height] duration-400 ease-[cubic-bezier(.65,0,.25,1)]",
            !vt && "hidden",
          )}
          style={vt ?? undefined}
        />
        {NHU_CAU_TU_VAN.map((n, i) => (
          <label key={n} data-chip className="relative flex-[1_0_auto] sm:flex-none">
            <input type="radio" name="nhuCau" value={n} checked={chon === i} onChange={() => setChon(i)} className="peer sr-only" />
            <span className="flex min-h-9 items-center justify-center rounded-lg border border-line px-1.5 text-[0.7rem] whitespace-nowrap text-txt transition-colors duration-300 hover:border-cham peer-checked:border-transparent peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-brand sm:min-h-9.5 sm:px-3 sm:text-sm">
              {n}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
