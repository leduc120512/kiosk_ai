import type { CauHoi } from "@kiosk-ai/shared/types";
import { JsonLd } from "@/components/seo/JsonLd";
import Image from "next/image";
import Link from "next/link";
import { chu } from "@/lib/chu";
import { DanhSachCauHoi } from "./DanhSachCauHoi";

/** Lời mời hỏi thêm: web nằm dưới tiêu đề, mobile nằm dưới danh sách. */
function HoiChuyenVien({ className }: { className: string }) {
  return (
    <p className={className}>
      {chu("Chưa thấy câu trả lời?")}{" "}
      <Link href="#lien-he" className="font-medium text-ink underline decoration-line underline-offset-4 transition hover:decoration-ink">
        {chu("Hỏi chuyên viên")}
      </Link>
    </p>
  );
}

/**
 * Câu hỏi thường gặp: nền trơn (liền khối bảng giá nên không có đệm trên), hai cột trên web (trái: tiêu đề + link hỏi chuyên viên; phải: danh sách kẻ mảnh
 * có hiệu ứng trượt). Cố ý tiết chế, không chấm bi, quầng sáng, thẻ đổ bóng. JSON-LD FAQPage cho Google.
 */
export function KhoiCauHoi({ ds }: { ds: CauHoi[] }) {
  if (ds.length === 0) return null;
  return (
    <section id="cau-hoi" className="xen-ke pb-10 sm:py-20">
      <div className="khung grid gap-5 sm:gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
        <div className="grid content-start gap-4 text-center sm:text-left" data-aos="fade-up">
          <p className="hidden text-sm font-medium text-brand sm:block">{chu("Câu hỏi thường gặp")}</p>
          <h2 className="text-2xl leading-tight sm:text-3xl">{chu("Trước khi bắt đầu, bạn có thể thắc mắc")}</h2>
          <p className="hidden max-w-[40ch] text-[1.0625rem] leading-relaxed text-txt sm:block">
            {chu("Những điều doanh nghiệp hay hỏi trước khi đưa AI vào phần mềm, kiosk và quy trình của mình.")}
          </p>
          <HoiChuyenVien className="mt-2 hidden text-[0.9375rem] text-txt sm:block" />
          <div className="relative mt-4 hidden h-60 overflow-hidden rounded-3xl bg-line sm:block">
            <Image src="/images/demo/gap-mat.webp" alt={chu("Hai người trao đổi bên bàn gỗ, có sổ tay và điện thoại")} fill sizes="32vw" className="object-cover" />
          </div>
        </div>

        <DanhSachCauHoi ds={ds} />
        <HoiChuyenVien className="text-center text-sm text-txt sm:hidden" />
      </div>

      <JsonLd
        duLieu={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: ds.map((c) => ({ "@type": "Question", name: c.hoi, acceptedAnswer: { "@type": "Answer", text: c.dap } })),
        }}
      />
    </section>
  );
}
