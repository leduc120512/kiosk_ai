import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { GiaiPhap } from "@kiosk-ai/shared/types";
import { DaiSlide } from "@/components/slider/DaiSlide";
import { BieuTuong, NetBieuTuong } from "@/components/ui/BieuTuong";
import { NutVideo } from "@/features/video/NutVideo";
import { OPhat } from "@/features/video/OPhat";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { HinhGon } from "./animations/HinhGon";
import { HoatCanhChungTu } from "./animations/HoatCanhChungTu";
import { HoatCanhKiosk } from "./animations/HoatCanhKiosk";
import { HoatCanhTroLy } from "./animations/HoatCanhTroLy";

const LOP_THE =
  "group bong-the relative isolate grid w-full content-start overflow-hidden rounded-3xl border border-line bg-white transition duration-300 sm:w-auto sm:gap-5 sm:p-7 sm:shadow-xs sm:hover:-translate-y-0.75 sm:hover:border-brand-vien sm:hover:shadow-2xl sm:hover:shadow-brand/20";

/** Phần chữ của một thẻ: nhãn, h3, mô tả, dòng "Xem chi tiết" (chỉ mobile), nút xem video. Link ở h3 phủ ra cả thẻ. Render ở server, hai giao diện dùng chung. */
function PhanChu({ g }: { g: GiaiPhap }) {
  return (
    <div className="grid content-start gap-2 px-4.5 pt-4 pb-5 sm:gap-3 sm:p-0">
      <span className="inline-flex items-center gap-2 justify-self-start rounded-full bg-brand-nhat py-1 pr-3 pl-1 text-[0.8125rem] font-semibold text-brand">
        <BieuTuong khoa={g.bieuTuong} co="nho" />
        {g.nhan}
      </span>
      <h3 className="text-[1.0625rem] sm:text-xl">
        <Link href={`/giai-phap/${g.slug}`} className="transition-colors group-hover:text-brand after:absolute after:inset-0 after:z-1">
          {g.tieuDe}
        </Link>
      </h3>
      <p className="text-sm text-txt sm:text-base">{g.moTaNgan}</p>
      <div className="flex items-center justify-between gap-3">
        <span aria-hidden="true" className="-my-1.5 inline-flex items-center gap-1 py-1.5 text-sm font-semibold text-brand sm:hidden">
          {chu("Xem chi tiết")}
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </span>
        {g.video ? <NutVideo video={g.video} tai={g.slug} kieu="nho" /> : null}
      </div>
    </div>
  );
}

/** Đang phát video thì khung hình nổi trên link phủ cả thẻ, để bấm được nút của video. */
const LOP_KHI_PHAT = "has-data-dang-phat:z-2";

/** Hình gọn của mobile, kèm chỗ phát video. */
function HinhMobile({ g }: { g: GiaiPhap }) {
  return (
    <div className={cn("relative sm:hidden", LOP_KHI_PHAT)}>
      <HinhGon slug={g.slug} />
      {g.video ? <OPhat ten={g.slug} /> : null}
    </div>
  );
}

/** Khung nền xám nhạt chứa hoạt cảnh, chỉ ở web (mobile dùng HinhGon). Ẩn bằng CSS thì hoạt cảnh cũng không chạy. */
function VungMinhHoa({ g, children, className }: { g: GiaiPhap; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative isolate hidden min-h-80 place-items-center overflow-hidden rounded-[0.39375rem] bg-soft p-6 has-data-dang-phat:aspect-16/10 sm:grid", LOP_KHI_PHAT, className)}>
      {children}
      {g.video ? <OPhat ten={g.slug} coThanh /> : null}
    </div>
  );
}

/**
 * "Xem AI làm việc ra sao": ba thẻ có hoạt cảnh, chạy khi cuộn tới (client), chữ render ở server cho SEO.
 * Web: hai thẻ trên chia đôi, thẻ chứng từ trải ngang. Mobile: tab chọn giải pháp và slide, hình gọn thay cho hoạt cảnh.
 * Thẻ có slug chưa có hoạt cảnh thì chỉ hiện phần chữ.
 */
export function KhoiGiaiPhap({ ds }: { ds: GiaiPhap[] }) {
  return (
    <DaiSlide
      nhan={chu("Giải pháp")}
      ten={ds.map((g) => g.tieuDe)}
      tab={ds.map((g) => (
        <Fragment key={g.slug}>
          <NetBieuTuong khoa={g.bieuTuong} className="size-4" />
          {g.nhan}
        </Fragment>
      ))}
      className="sm:grid-cols-6 sm:gap-5"
    >
      {ds.map((g) => {
        if (g.slug === "ai-doc-chung-tu") {
          return (
            <article key={g.slug} data-aos="fade-up" className={cn(LOP_THE, "items-center sm:col-span-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]")}>
              <HinhMobile g={g} />
              <HoatCanhChungTu phanChu={<PhanChu g={g} />} oPhat={g.video ? <OPhat ten={g.slug} coThanh /> : null} />
            </article>
          );
        }
        return (
          <article key={g.slug} data-aos="fade-up" data-aos-delay={g.slug === "kiosk-ai-tu-phuc-vu" ? 100 : 0} className={cn(LOP_THE, "sm:col-span-3")}>
            <HinhMobile g={g} />
            <PhanChu g={g} />
            {g.slug === "tro-ly-ai-trong-phan-mem" ? (
              <VungMinhHoa g={g} className="place-items-stretch bg-nen-demo p-0">
                <HoatCanhTroLy />
              </VungMinhHoa>
            ) : g.slug === "kiosk-ai-tu-phuc-vu" ? (
              <VungMinhHoa g={g}>
                <HoatCanhKiosk />
              </VungMinhHoa>
            ) : null}
          </article>
        );
      })}
    </DaiSlide>
  );
}
