"use client";

import { useRef, useState } from "react";
import { cho, useHoatCanhKhiHien } from "@/hooks/useHoatCanhKhiHien";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import type { KhoaDich, KichBanDemo } from "./kich-ban-demo";

/**
 * Bản mobile của DemoTroLy: một cảnh hỏi đáp, thấp vừa một màn. Bước đang chỉ chạy lần lượt,
 * viền vàng nhảy theo tới đúng chỗ trong phần mềm mẫu phía trên. Mỗi ngành một bản, nằm trong dải vuốt (DaiDemo).
 */
export function DemoTroLyGon({ kb }: { kb: KichBanDemo }) {
  const khung = useRef<HTMLDivElement>(null);
  const [buoc, setBuoc] = useState(0);
  const cau = kb.cauHoi[0];
  const soBuoc = cau?.buoc.length ?? 0;
  const dich = cau?.buoc[buoc]?.[0];

  useHoatCanhKhiHien(
    khung,
    async (conChay) => {
      for (let i = 0; i < Math.max(1, soBuoc); i++) {
        if (!conChay()) return;
        setBuoc(i);
        await cho(1900);
      }
    },
    () => setBuoc(Math.max(0, soBuoc - 1)),
  );

  if (!cau) return null;

  const lopDich = (khoa: KhoaDich) => cn("rounded-lg transition-shadow duration-500", dich === khoa && "ring-[0.1875rem] ring-highlight");
  // Câu hỏi chỉ tới nút nào thì hiện nút đó, không thì hiện nút chính.
  const soNut = Number(cau.buoc.find(([khoa]) => khoa.startsWith("nut-"))?.[0].slice(4) ?? 2);
  const theMo = cau.buoc.slice(0, buoc + 1).findLast(([khoa]) => khoa.startsWith("the-"))?.[0] ?? "the-0";

  return (
    <div ref={khung} role="group" aria-label={chu("Minh hoạ trợ lý AI trong phần mềm {ten}", { ten: kb.tenPhanMem.toLowerCase() })} className="w-full text-left text-[0.8125rem]">
      <div aria-hidden="true" className="flex items-center gap-1.25 border-b border-line bg-soft px-3 py-2 text-[0.6875rem] text-mute">
        {[0, 1, 2].map((i) => (
          <i key={i} className="size-1.75 rounded-full bg-line" />
        ))}
        <span className="ml-2 truncate rounded-md bg-white px-2.5 py-0.25">{kb.url}</span>
      </div>

      <div aria-hidden="true" className="grid gap-2.5 border-b border-line px-3.5 py-3">
        <div className="flex items-center justify-between gap-3">
          <b className={cn("-mx-1.5 px-1.5 text-[0.9375rem] font-semibold", lopDich("menu"))}>{kb.menuMo}</b>
          <span
            className={cn(
              "px-2.5 py-1 font-medium whitespace-nowrap",
              soNut === 2 ? "bg-brand text-white" : "border border-line",
              lopDich(`nut-${soNut}` as KhoaDich),
            )}
          >
            {kb.nut[soNut]}
          </span>
        </div>
        <div className="flex gap-1.5">
          {kb.the.map((t, i) => {
            const khoa = `the-${i}` as KhoaDich;
            return (
              <span key={t} className={cn("px-2 py-0.75 whitespace-nowrap", theMo === khoa ? "bg-soft font-medium text-ink" : "text-mute", lopDich(khoa))}>
                {t}
              </span>
            );
          })}
        </div>
      </div>

      <div className="grid gap-2 px-3.5 py-3">
        <p className="justify-self-end rounded-2xl rounded-br-sm bg-ink px-3 py-1.75 text-white">{cau.hoi}</p>
        <div className="rounded-2xl rounded-bl-sm bg-soft px-3 py-2">
          {chu("Bạn làm {so} bước:", { so: soBuoc })}
          <ol className="mt-1 grid gap-0.5">
            {cau.buoc.map(([khoa, noiDung], i) => (
              <li
                key={khoa + i}
                className={cn("-mx-1.5 flex gap-2 rounded-lg px-1.5 py-0.75 transition-colors duration-500", i === buoc && "bg-highlight-nhat")}
              >
                <span
                  className={cn(
                    "mt-0.25 grid size-4.5 flex-none place-items-center rounded-full text-[0.6875rem] font-semibold transition-colors duration-500",
                    i === buoc ? "bg-highlight-dam" : "bg-white",
                  )}
                >
                  {i + 1}
                </span>
                {noiDung}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
