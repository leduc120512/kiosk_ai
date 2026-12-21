"use client";

import { useRef, useState } from "react";
import { cho, useHoatCanhKhiHien } from "@/hooks/useHoatCanhKhiHien";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

/** Thẻ "Kiosk AI tự phục vụ": kiosk nghe câu hỏi, trả lời, khách bấm lấy số, phiếu in ra. */
export function HoatCanhKiosk() {
  const khung = useRef<HTMLDivElement>(null);
  const soKe = useRef(112);
  const [nghe, setNghe] = useState(false);
  const [buoc, setBuoc] = useState(0); // 1: câu hỏi, 2: trả lời, 3: nút chọn
  const [nhan, setNhan] = useState(false);
  const [phieu, setPhieu] = useState<{ so: number; kieu: "an" | "in" | "tinh" }>({ so: 112, kieu: "an" });

  useHoatCanhKhiHien(
    khung,
    async (ok) => {
      setBuoc(0);
      setNghe(false);
      setPhieu((p) => ({ ...p, kieu: "an" }));
      await cho(800);
      if (!ok()) return;
      setNghe(true);
      await cho(1600);
      if (!ok()) return;
      setNghe(false);
      setBuoc(1);
      await cho(800);
      if (!ok()) return;
      setBuoc(2);
      await cho(700);
      if (!ok()) return;
      setBuoc(3);
      await cho(1000);
      if (!ok()) return;
      setNhan(true);
      await cho(220);
      setNhan(false);
      setPhieu({ so: soKe.current, kieu: "in" });
      soKe.current = soKe.current < 119 ? soKe.current + 1 : 112;
      await cho(3800);
    },
    () => {
      setBuoc(3);
      setPhieu({ so: 112, kieu: "tinh" });
    },
  );

  return (
    <div ref={khung} className="grid w-full max-w-80 justify-items-center" role="img" aria-label={chu("Minh hoạ màn hình kiosk in phiếu số thứ tự")}>
      <div className="grid w-full gap-2.5 rounded-[0.4375rem] border-8 border-soft bg-white p-4.5 text-[0.84rem] shadow-2xl shadow-ink/20 ring-1 ring-line">
        <div className={cn("flex items-center gap-2 border-b border-line pb-2.5 text-xs transition-colors", nghe ? "text-brand" : "text-mute")}>
          <b className="flex h-3.5 items-center gap-0.5" aria-hidden="true">
            {[0, 120, 240, 360].map((tre) => (
              <i
                key={tre}
                className={cn("h-1 w-0.75 rounded-full transition-colors", nghe ? "animate-song bg-brand" : "bg-cham")}
                style={{ animationDelay: `${tre}ms` }}
              />
            ))}
          </b>
          <span>{nghe ? chu("Đang nghe") : chu("Bấm hoặc nói để hỏi")}</span>
        </div>
        <div data-hien={buoc >= 1} className="hien-dan justify-self-end rounded-xl rounded-br-sm bg-ink px-3 py-2 text-white">
          {chu("Tôi muốn đổi thẻ ngân hàng bị hỏng")}
        </div>
        <div data-hien={buoc >= 2} className="hien-dan rounded-xl rounded-bl-sm bg-brand-nhat px-3 py-2">
          {chu("Bạn lấy số quầy 2 và mang CCCD gắn chip nhé.")}
        </div>
        <div data-hien={buoc >= 3} className="hien-dan mt-1 grid grid-cols-2 gap-2 text-xs font-medium">
          <span
            className={cn(
              "rounded-[0.21875rem] border border-brand bg-brand p-2.5 text-white transition",
              nhan && "scale-93 ring-[0.25rem] ring-brand/20",
            )}
          >
            {chu("Lấy số quầy 2")}
          </span>
          <span className="rounded-[0.21875rem] border border-line p-2.5">{chu("Giấy tờ cần mang")}</span>
        </div>
      </div>
      <div className="mt-3.5 h-2 w-[56%] rounded-full bg-cham" aria-hidden="true" />
      <div
        key={phieu.so + phieu.kieu}
        className={cn(
          "phieu-rang-cua -mt-1 grid w-[46%] gap-0.5 bg-white px-3 pt-2.5 pb-3.5 text-center shadow-lg shadow-ink/15",
          phieu.kieu === "in" && "animate-in-phieu",
        )}
        style={phieu.kieu === "tinh" ? { clipPath: "none" } : undefined}
      >
        <small className="text-[0.72rem] text-mute">{chu("Số thứ tự")}</small>
        <b className="text-2xl font-semibold tracking-tight text-brand">B-{phieu.so}</b>
        <small className="text-[0.72rem] text-mute">{chu("Quầy 2, còn 3 người")}</small>
      </div>
    </div>
  );
}
