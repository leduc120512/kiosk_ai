import type { ReactNode } from "react";
import type { GiaiPhap } from "@kiosk-web/shared/types";
import { BieuTuong } from "@/components/ui/BieuTuong";
import { cn } from "@/lib/cn";
import { HoatCanhChungTu } from "./hoat-canh/HoatCanhChungTu";
import { HoatCanhKiosk } from "./hoat-canh/HoatCanhKiosk";
import { HoatCanhTroLy } from "./hoat-canh/HoatCanhTroLy";

const LOP_THE =
  "grid content-start gap-5 overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-xs transition duration-300 hover:-translate-y-0.75 hover:border-brand-vien hover:shadow-2xl hover:shadow-brand/20 xsm:p-7";

/** Phần chữ của một thẻ: nhãn, h3, mô tả, link chi tiết. Render ở server. */
function PhanChu({ g }: { g: GiaiPhap }) {
  return (
    <div className="grid content-start gap-3">
      <span className="inline-flex items-center gap-2 justify-self-start rounded-full bg-brand-nhat py-1 pr-3 pl-1 text-[0.8125rem] font-semibold text-brand">
        <BieuTuong khoa={g.bieuTuong} co="nho" />
        {g.nhan}
      </span>
      <h3 className="text-2xl">{g.tieuDe}</h3>
      <p className="text-txt">{g.moTaNgan}</p>
    </div>
  );
}

/** Khung chấm bi chứa hoạt cảnh. */
function VungMinhHoa({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative isolate grid min-h-80 place-items-center overflow-hidden rounded-[1.125rem] bg-soft p-6", className)}>
      <div className="nen-cham-bi absolute inset-0 -z-1 bg-size-[1.125rem_1.125rem] mask-[radial-gradient(ellipse_at_center,#000_35%,transparent_85%)]" />
      {children}
    </div>
  );
}

/**
 * "Xem AI làm việc ra sao": ba thẻ có hoạt cảnh, chạy khi cuộn tới (client), chữ render ở server cho SEO.
 * Web: hai thẻ trên chia đôi, thẻ chứng từ trải ngang. Mobile: xếp dọc.
 * Thẻ có slug chưa có hoạt cảnh thì chỉ hiện phần chữ.
 */
export function KhoiGiaiPhap({ ds }: { ds: GiaiPhap[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-6">
      {ds.map((g) => {
        if (g.slug === "ai-doc-chung-tu") {
          return (
            <article key={g.slug} data-aos="fade-up" className={cn(LOP_THE, "items-center md:col-span-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]")}>
              <HoatCanhChungTu phanChu={<PhanChu g={g} />} />
            </article>
          );
        }
        return (
          <article key={g.slug} data-aos="fade-up" data-aos-delay={g.slug === "kiosk-ai-tu-phuc-vu" ? 100 : 0} className={cn(LOP_THE, "md:col-span-3")}>
            <PhanChu g={g} />
            {g.slug === "tro-ly-ai-trong-phan-mem" ? (
              <VungMinhHoa className="place-items-stretch bg-nen-demo p-0">
                <HoatCanhTroLy />
              </VungMinhHoa>
            ) : g.slug === "kiosk-ai-tu-phuc-vu" ? (
              <VungMinhHoa>
                <HoatCanhKiosk />
              </VungMinhHoa>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
