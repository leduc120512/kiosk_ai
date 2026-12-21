import { VaoLanLuot } from "@/components/motion/VaoLanLuot";
import { NutLienKet } from "@/components/ui/NutBam";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import type { NganhNghe } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";
import { DemoNganh } from "./demo/DemoNganh";

/** Hero trang chủ: chứa H1 duy nhất của trang. Chữ render ở server, chỉ khung demo là client. */
export function KhoiHero({ nganhNghe }: { nganhNghe: NganhNghe[] }) {
  const camKet = [chu("Không thay hệ thống đang dùng"), chu("Dữ liệu đặt tại Việt Nam"), chu("Chạy thử trước khi ký")];
  return (
    <section className="xen-ke relative overflow-hidden">
      {/* Mobile: quầng sáng xanh rất nhạt sau tiêu đề cho màn đầu đỡ phẳng (gradient, không filter blur cho nhẹ máy). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] bg-[radial-gradient(70%_60%_at_50%_0%,color-mix(in_srgb,var(--color-brand)_13%,transparent),transparent)] sm:hidden"
      />
      {/* Vào trang: các dòng hiện lần lượt từ dưới lên (CSS, không chờ JS). */}
      <VaoLanLuot
        className="khung relative grid justify-items-center gap-3.5 pt-7 pb-8 text-center sm:gap-6 sm:pt-16 sm:pb-16"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1 pr-3.5 pl-1.5 text-[0.8125rem] text-txt sm:text-sm shadow-xs">
          <b className="rounded-full bg-brand-nhat px-2.5 text-xs font-semibold text-brand">{chu("Mới")}</b>
          {chu("Trợ lý AI gắn vào phần mềm có sẵn")}
        </span>
        <TieuDeTrang className="max-w-[18ch] text-[1.9375rem] leading-[1.15] sm:text-5xl sm:leading-[1.15]">
          {chu("Hỏi một câu, AI hướng dẫn cho bạn")}
        </TieuDeTrang>
        {/* Nút và cam kết đi thành một cụm. */}
        <div className="grid w-full justify-items-center gap-4">
          {/* Mobile: hai nút chia đôi một hàng. */}
          <div className="flex w-full justify-center gap-2 sm:w-auto sm:gap-2.5">
            <NutLienKet href="#lien-he" className="flex-1 px-3 whitespace-nowrap sm:flex-none sm:px-5">{chu("Nhận tư vấn miễn phí")}</NutLienKet>
            <NutLienKet href="#tinh-nang" kieu="vien" className="flex-1 px-3 whitespace-nowrap sm:flex-none sm:px-5">
              {chu("Xem giải pháp")}
            </NutLienKet>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-3.5 gap-y-1 text-[0.8125rem] text-txt sm:gap-x-5.5 sm:gap-y-2 sm:text-sm">
            {camKet.map((c) => (
              <li key={c} className="dau-tich">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <DemoNganh ds={nganhNghe} />
      </VaoLanLuot>
    </section>
  );
}
