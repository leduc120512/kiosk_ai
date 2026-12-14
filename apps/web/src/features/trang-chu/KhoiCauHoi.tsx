import type { CauHoi } from "@kiosk-web/shared/types";
import { JsonLd } from "@/components/seo/JsonLd";
import Link from "next/link";
import { DanhSachCauHoi } from "./DanhSachCauHoi";

/**
 * Câu hỏi thường gặp: nền trắng trơn, hai cột trên web (trái: tiêu đề + link hỏi chuyên viên; phải: danh sách kẻ mảnh
 * có hiệu ứng trượt). Cố ý tiết chế, không chấm bi, quầng sáng, thẻ đổ bóng. JSON-LD FAQPage cho Google.
 */
export function KhoiCauHoi({ ds }: { ds: CauHoi[] }) {
  return (
    <section id="cau-hoi" className="bg-white py-12 md:py-16 lg:py-20">
      <div className="khung grid gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
        <div className="grid content-start gap-4" data-aos="fade-up">
          <p className="text-sm font-medium text-brand">Câu hỏi thường gặp</p>
          <h2 className="text-[1.75rem] leading-tight md:text-[2.25rem]">Trước khi bắt đầu, bạn có thể thắc mắc</h2>
          <p className="max-w-[40ch] text-[1.0625rem] leading-relaxed text-txt">
            Những điều doanh nghiệp hay hỏi trước khi đưa AI vào phần mềm, kiosk và quy trình của mình.
          </p>
          <p className="mt-2 text-[0.9375rem] text-txt">
            Chưa thấy câu trả lời?{" "}
            <Link
              href="#lien-he"
              className="font-medium text-ink underline decoration-line underline-offset-4 transition hover:decoration-ink"
            >
              Hỏi chuyên viên
            </Link>
          </p>
        </div>

        <DanhSachCauHoi ds={ds} />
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
