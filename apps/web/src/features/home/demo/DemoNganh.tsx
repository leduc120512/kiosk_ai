"use client";

import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import type { NganhNghe } from "@kiosk-ai/shared/types";
import { cuonToi } from "@/components/motion/CuonMuot";
import { BieuTuong } from "@/components/ui/BieuTuong";
import { ChiMobile, ChiWeb } from "@/components/ui/ChiManHinh";
import { useGiaoDien } from "@/hooks/useGiaoDien";
import { useTuChuyenSlide } from "@/hooks/useTuChuyenSlide";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { DemoTroLy } from "./DemoTroLy";
import { DemoTroLyGon } from "./DemoTroLyGon";
import { layKichBanDemo, type KichBanDemo } from "./kich-ban-demo";

/** Ngành mở sẵn khi vào trang. */
const NGANH_MAC_DINH = "san-xuat";

interface DaiDemoProps {
  ds: NganhNghe[];
  kichBan: Record<string, KichBanDemo>;
  /** Vuốt sang demo của ngành khác. */
  onDoi: (id: string) => void;
  ref: Ref<{ toi: (i: number) => void }>;
}

/** Mobile: mỗi ngành một thẻ demo, vuốt trái phải để đổi ngành, hé mép thẻ kế. Không tự chuyển vì demo đang chạy từng bước. */
function DaiDemo({ ds, kichBan, onDoi, ref }: DaiDemoProps) {
  const ray = useRef<HTMLDivElement>(null);
  const { dang, chon } = useTuChuyenSlide({ ray, khoang: 0 });
  const id = ds[dang]?.id;

  useImperativeHandle(ref, () => ({ toi: chon }), [chon]);
  useEffect(() => {
    if (id) onDoi(id);
  }, [id, onDoi]);

  return (
    <div ref={ray} className="dai-vuot relative -mx-4 scroll-px-4 gap-3 overflow-y-hidden px-4 pt-1 pb-7">
      {ds.map((n) => {
        const kb = kichBan[n.id];
        return kb ? (
          <div key={n.id} className="flex w-[93%] overflow-hidden rounded-xl border border-line bg-white shadow-lg shadow-ink/10">
            <DemoTroLyGon kb={kb} />
          </div>
        ) : null;
      })}
    </div>
  );
}

/**
 * Demo trợ lý ở hero kèm dải chọn ngành ngay phía trên khung, để vừa bấm vừa thấy demo đổi.
 * Dải ngành là một thanh "viên thuốc": chữ không xuống dòng, ngành đang chọn nền tối.
 * Mobile: vuốt ngang cả dải ngành lẫn khung demo (DaiDemo). Web: một hàng giữa trang; thiếu chỗ thì xuống hàng, `text-balance` chia đều các hàng nên không còn một nút trơ ở hàng dưới.
 * Bấm ngành thì cuộn mượt tới để thấy cả dải lẫn demo. Mobile: khung demo thấp (DemoTroLyGon), đang thấy trọn thì không cuộn.
 */
export function DemoNganh({ ds }: { ds: NganhNghe[] }) {
  // Kịch bản có chữ sửa được ở quản trị (chu()), nên dựng lúc chạy, không để hằng đầu module.
  const kichBan = useMemo(() => layKichBanDemo(), []);
  const coDemo = ds.filter((n) => kichBan[n.id]);
  // Mobile: ngành mở sẵn đứng đầu, nếu không sẽ nằm khuất bên phải.
  const dsMobile = [...coDemo].sort((a, b) => Number(b.id === NGANH_MAC_DINH) - Number(a.id === NGANH_MAC_DINH));
  const [chon, setChon] = useState(coDemo.some((n) => n.id === NGANH_MAC_DINH) ? NGANH_MAC_DINH : (coDemo[0]?.id ?? ""));
  const [daDoi, setDaDoi] = useState(false);
  const khung = useRef<HTMLDivElement>(null);
  const dai = useRef<HTMLDivElement>(null);
  const daiDemo = useRef<{ toi: (i: number) => void }>(null);
  const giaoDien = useGiaoDien();
  const kb = kichBan[chon];

  function chonNganh(id: string) {
    // Dải ngành lên sát dưới header, khung demo hiện trọn bên dưới.
    const k = khung.current;
    if (k && (giaoDien !== "mobile" || k.getBoundingClientRect().bottom > window.innerHeight)) cuonToi(k);
    if (id === chon) return;
    if (giaoDien === "mobile") {
      // Dải demo trượt tới thẻ đó, trượt tới đâu thì ngành sáng theo tới đó.
      daiDemo.current?.toi(dsMobile.findIndex((n) => n.id === id));
      return;
    }
    setChon(id);
    setDaDoi(true);
  }

  // Mobile: ngành đang xem nằm sát mép thì kéo dải ngành cho nó vào giữa.
  useEffect(() => {
    const d = dai.current;
    const nut = d?.querySelector<HTMLElement>("[aria-selected=true]");
    if (d && nut) d.scrollTo({ left: nut.offsetLeft - (d.clientWidth - nut.offsetWidth) / 2, behavior: "smooth" });
  }, [chon]);

  if (!kb) return null;

  return (
    <div ref={khung} className="mt-1.5 grid w-full gap-3 sm:mt-10 sm:gap-4">
      <div
        ref={dai}
        role="tablist"
        aria-label={chu("Chọn ngành để xem trợ lý trong phần mềm của ngành đó")}
        className="dai-vuot relative -mx-4 snap-none gap-1.5 px-4 pb-0 sm:mx-auto sm:block sm:overflow-visible sm:rounded-[1.75rem] sm:text-center sm:text-balance sm:border sm:border-line sm:bg-white sm:p-1.5 sm:shadow-sm"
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
                "flex flex-none items-center gap-2 rounded-full sm:m-0.75 sm:inline-flex sm:align-top border py-1.5 pr-4 pl-1.5 text-sm font-medium whitespace-nowrap transition duration-300 sm:border-transparent",
                n.id === NGANH_MAC_DINH && "order-first sm:order-none",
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
        className="w-full min-w-0 sm:flex sm:border sm:border-line sm:bg-white sm:h-[min(80svh,56rem)] sm:min-h-[32.5rem] sm:rounded-[0.48125rem] sm:p-2.5 sm:shadow-2xl sm:shadow-ink/15"
      >
        <ChiMobile>
          <DaiDemo ref={daiDemo} ds={dsMobile} kichBan={kichBan} onDoi={setChon} />
        </ChiMobile>
        <ChiWeb className="sm:flex sm:w-full">
          {/* Đổi key: dựng lại demo từ đầu, chạy hiệu ứng hiện vào. Vào trang lần đầu thì không. */}
          <div key={chon} className={cn("flex w-full", daDoi && "animate-hien-vao")}>
            <DemoTroLy kb={kb} treTuHoi={daDoi ? 600 : 1200} />
          </div>
        </ChiWeb>
      </div>
    </div>
  );
}
