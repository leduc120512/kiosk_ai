import { Khoi } from "@/components/ui/Khoi";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { taoMetadata } from "@/lib/seo";

/** SSG: nội dung cố định, dựng một lần lúc build, không bao giờ chạy lại ở server. */
export const dynamic = "force-static";

export const metadata = taoMetadata({
  tieuDe: "Về chúng tôi",
  moTa: "Kiosk AI là đội làm AI cho doanh nghiệp: trợ lý trong phần mềm, kiosk tự phục vụ, AI đọc chứng từ và tự động hoá quy trình.",
  duongDan: "/ve-chung-toi",
});

export default function VeChungToi() {
  return (
    <Khoi>
      <TieuDeTrang>Về chúng tôi</TieuDeTrang>
      <p className="mt-6 max-w-[65ch] text-lg text-txt">Nội dung giới thiệu, chờ chốt giao diện và nội dung.</p>
    </Khoi>
  );
}
