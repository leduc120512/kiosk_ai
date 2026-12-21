"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cho, useHoatCanhKhiHien } from "@/hooks/useHoatCanhKhiHien";
import { chu } from "@/lib/chu";

const lopBong = "max-w-[86%] rounded-2xl px-3.5 py-2.5 text-sm shadow-lg shadow-ink/10";

/** Thẻ "Trợ lý trong phần mềm": ảnh nhóm nhân viên, bong bóng hỏi, AI gõ rồi trả lời. */
export function HoatCanhTroLy() {
  const khung = useRef<HTMLDivElement>(null);
  const [hoi, setHoi] = useState(false);
  const [dangGo, setDangGo] = useState(false);
  const [dap, setDap] = useState(false);

  useHoatCanhKhiHien(
    khung,
    async (ok) => {
      setHoi(false);
      setDap(false);
      await cho(450);
      setDangGo(false);
      await cho(500);
      if (!ok()) return;
      setHoi(true);
      await cho(900);
      if (!ok()) return;
      setDangGo(true);
      await cho(1400);
      if (!ok()) return;
      setDangGo(false);
      setDap(true);
      await cho(4500);
    },
    () => {
      setHoi(true);
      setDap(true);
    },
  );

  return (
    <div ref={khung} className="relative h-full min-h-80 w-full overflow-hidden">
      <Image
        src="/images/nhom.webp"
        alt={chu("Nhóm nhân viên cùng xem phần mềm trên máy tính")}
        fill
        sizes="(min-width: 40rem) 40vw, 100vw"
        className="object-cover object-[50%_25%]"
      />
      <div className="absolute inset-x-0 top-[35%] bottom-0 bg-linear-to-b from-ink/0 to-ink/50" />
      <div className="absolute inset-x-3.5 bottom-3.5 z-1 grid max-w-100 gap-2.5">
        <div data-hien={hoi} className={`hien-dan origin-bottom-right justify-self-end bg-ink text-white ${lopBong}`}>
          {chu("Sao tôi không xoá được đơn?")}
        </div>
        {dangGo ? (
          <div data-hien="true" className={`hien-dan origin-bottom-left border border-line bg-white ${lopBong}`} aria-label={chu("Trợ lý đang trả lời")}>
            {[0, 150, 300].map((tre) => (
              <span key={tre} className="mr-1 inline-block size-1.5 animate-nhay rounded-full bg-mute" style={{ animationDelay: `${tre}ms` }} />
            ))}
          </div>
        ) : (
          <div data-hien={dap} className={`hien-dan origin-bottom-left border border-line bg-white ${lopBong}`}>
            {chu("Đơn đã duyệt chỉ huỷ được. Vào Thao tác, chọn Huỷ đơn và ghi lý do.")}
            <small className="mt-1 block text-xs text-mute">{chu("Nguồn: Câu hỏi thường gặp")}</small>
          </div>
        )}
      </div>
    </div>
  );
}
