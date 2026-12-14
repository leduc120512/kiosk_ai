"use client";

import { useRef, useState } from "react";
import type { NganhNghe } from "@kiosk-web/shared/types";
import { cuonToi } from "@/components/motion/CuonMuot";
import { BieuTuong } from "@/components/ui/BieuTuong";
import { cn } from "@/lib/cn";
import { DemoTroLy } from "./DemoTroLy";
import { KICH_BAN_DEMO } from "./kich-ban-demo";

/** Ngành mở sẵn khi vào trang (bản demo gốc của preview). */
const NGANH_MAC_DINH = "san-xuat";

/**
 * Demo trợ lý ở hero kèm dải chọn ngành ngay phía trên khung, để vừa bấm vừa thấy demo đổi.
 * Dải ngành là một thanh "viên thuốc": chữ không xuống dòng, ngành đang chọn nền tối.
 * Mobile: vuốt ngang. Web: một hàng giữa trang (thiếu chỗ thì xuống hàng, vẫn căn giữa).
 * Bấm ngành khi khung demo đang khuất thì cuộn mượt tới để thấy cả dải lẫn demo.
 */
export function DemoNganh({ ds }: { ds: NganhNghe[] }) {
  const coDemo = ds.filter((n) => KICH_BAN_DEMO[n.id]);
  const [chon, setChon] = useState(coDemo.some((n) => n.id === NGANH_MAC_DINH) ? NGANH_MAC_DINH : (coDemo[0]?.id ?? ""));
  const [daDoi, setDaDoi] = useState(false);
  const khung = useRef<HTMLDivElement>(null);
  const kb = KICH_BAN_DEMO[chon];

  function chonNganh(id: string) {
    // Bấm ngành nào cũng cuộn mượt: dải ngành lên sát dưới header, khung demo hiện trọn bên dưới.
    if (khung.current) cuonToi(khung.current);
    if (id === chon) return;
    setChon(id);
    setDaDoi(true);
  }

  if (!kb) return null;

  return (
    <div ref={khung} className="mt-6 grid w-full gap-4 md:mt-10">
      <div
        role="tablist"
        aria-label="Chọn ngành để xem trợ lý trong phần mềm của ngành đó"
        className="dai-vuot gap-1.5 md:mx-auto md:flex-wrap md:justify-center md:overflow-visible md:rounded-full md:border md:border-line md:bg-white md:p-1.5 md:pb-1.5 md:shadow-sm"
      >
        {coDemo.map((n) => {
          const dangChon = n.id === chon;
          return (
            <button
              key={n.id}
              type="button"
              role="tab"
              id={`the-nganh-${n.id}`}
              aria-selected={dangChon}
              aria-controls="demo-nganh"
              onClick={() => chonNganh(n.id)}
              className={cn(
                "flex flex-none items-center gap-2 rounded-full border py-1.5 pr-4 pl-1.5 text-sm font-medium whitespace-nowrap transition duration-300 md:border-transparent",
                dangChon
                  ? "border-ink bg-ink text-white shadow-md shadow-ink/20"
                  : "border-line bg-white text-txt hover:bg-soft hover:text-ink",
              )}
            >
              <BieuTuong khoa={n.bieuTuong} co="nho" />
              <span>{n.ten}</span>
            </button>
          );
        })}
      </div>

      <div
        id="demo-nganh"
        role="tabpanel"
        aria-labelledby={`the-nganh-${chon}`}
        className="flex w-full rounded-[1.375rem] border border-line bg-white p-2.5 shadow-2xl shadow-ink/15 md:h-[min(80svh,56rem)] md:min-h-[32.5rem]"
      >
        {/* Đổi key: dựng lại demo từ đầu, chạy hiệu ứng hiện vào. Vào trang lần đầu thì không. */}
        <div key={chon} className={cn("flex w-full", daDoi && "animate-hien-vao")}>
          <DemoTroLy kb={kb} treTuHoi={daDoi ? 600 : 1200} />
        </div>
      </div>
    </div>
  );
}
