"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { NHU_CAU_TU_VAN } from "@kiosk-web/shared/types";
import { cn } from "@/lib/cn";

type ViTri = { left: number; top: number; width: number; height: number };

/**
 * Nhóm radio "Bạn quan tâm": một ô nền tối trượt từ lựa chọn cũ sang lựa chọn mới
 * (cả khi chip nằm ở dòng khác). Mobile: một hàng vuốt ngang, chip vừa chọn tự vào giữa. Vẫn là radio thật nên FormData đọc được "nhuCau", bàn phím dùng mũi tên được.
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
    const ro = new ResizeObserver(doLai);
    ro.observe(k);
    return () => ro.disconnect();
  }, [chon]);

  function doi(i: number) {
    setChon(i);
    const k = khung.current;
    const chip = k?.querySelectorAll<HTMLElement>("[data-chip]")[i];
    if (k && chip) k.scrollTo({ left: chip.offsetLeft - (k.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }

  useLayoutEffect(() => {
    if (vt && !daDo) requestAnimationFrame(() => setDaDo(true));
  }, [vt, daDo]);

  return (
    <fieldset className="grid min-w-0 gap-2">
      <legend className="mb-2 text-sm font-medium text-txt">Bạn quan tâm</legend>
      <div ref={khung} className="dai-vuot relative -mx-4.5 snap-none gap-2 px-4.5 py-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:p-0">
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
          <label key={n} data-chip className="relative">
            <input type="radio" name="nhuCau" value={n} checked={chon === i} onChange={() => doi(i)} className="peer sr-only" />
            <span className="inline-flex min-h-9.5 items-center rounded-lg border border-line px-3 text-sm whitespace-nowrap text-txt transition-colors duration-300 hover:border-cham peer-checked:border-transparent peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-brand">
              {n}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
