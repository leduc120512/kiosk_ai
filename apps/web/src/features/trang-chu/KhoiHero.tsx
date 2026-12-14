import { GsapHienDan } from "@/components/motion/GsapHienDan";
import { NutLienKet } from "@/components/ui/NutBam";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import type { NganhNghe } from "@kiosk-web/shared/types";
import { DemoNganh } from "./demo/DemoNganh";

const CAM_KET = ["Không thay hệ thống đang dùng", "Dữ liệu đặt tại Việt Nam", "Chạy thử trước khi ký"];

/** Hero trang chủ: chứa H1 duy nhất của trang. Chữ render ở server, chỉ khung demo là client. */
export function KhoiHero({ nganhNghe }: { nganhNghe: NganhNghe[] }) {
  return (
    <section className="relative overflow-hidden bg-soft">
      <div className="nen-cham-bi pointer-events-none absolute inset-0 mask-[linear-gradient(#000_55%,transparent)]" />
      {/* Vào trang: các dòng hiện lần lượt từ dưới lên (GSAP). */}
      <GsapHienDan
        boChon=":scope > *"
        className="khung relative grid justify-items-center gap-5 pt-10 pb-12 text-center md:gap-6 md:pt-16 md:pb-16"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1 pr-3.5 pl-1.5 text-sm text-txt shadow-xs">
          <b className="rounded-full bg-brand-nhat px-2.5 text-xs font-semibold text-brand">Mới</b>
          Trợ lý AI gắn vào phần mềm có sẵn
        </span>
        <TieuDeTrang className="mb-1 max-w-[18ch] leading-[1.08] md:mb-2 lg:text-[3.875rem]">
          Hỏi một câu, AI chỉ đúng chỗ cần bấm
        </TieuDeTrang>
        {/* Nút và cam kết đi thành một cụm. */}
        <div className="grid justify-items-center gap-4">
          <div className="flex flex-wrap justify-center gap-2.5">
            <NutLienKet href="#lien-he">Nhận tư vấn miễn phí</NutLienKet>
            <NutLienKet href="#tinh-nang" kieu="vien">
              Xem giải pháp
            </NutLienKet>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-5.5 gap-y-2 text-sm text-txt">
            {CAM_KET.map((c) => (
              <li key={c} className="dau-tich">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <DemoNganh ds={nganhNghe} />
      </GsapHienDan>
    </section>
  );
}
