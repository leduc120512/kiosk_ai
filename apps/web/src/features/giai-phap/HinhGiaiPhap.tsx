import type { ComponentType } from "react";
import type { GiaiPhap } from "@kiosk-web/shared/types";
import { KhiHien } from "@/components/motion/KhiHien";
import { OPhat } from "@/features/video/OPhat";
import { cn } from "@/lib/cn";
import { HinhAiRieng } from "./hinh/HinhAiRieng";
import { HinhChatbot } from "./hinh/HinhChatbot";
import { HinhChungTu } from "./hinh/HinhChungTu";
import { HinhKiosk } from "./hinh/HinhKiosk";
import { HinhQuyTrinh } from "./hinh/HinhQuyTrinh";
import { HinhTroLy } from "./hinh/HinhTroLy";

/** Hình minh hoạ theo slug. Giải pháp mới chưa có hình thì không hiện khung hình. */
const HINH: Record<string, ComponentType> = {
  "tro-ly-ai-trong-phan-mem": HinhTroLy,
  "chatbot-da-kenh": HinhChatbot,
  "kiosk-ai-tu-phuc-vu": HinhKiosk,
  "ai-doc-chung-tu": HinhChungTu,
  "tu-dong-hoa-quy-trinh": HinhQuyTrinh,
  "ai-rieng-tren-du-lieu-rieng": HinhAiRieng,
};

/** Đang phát video: viền, nền theo khung phát. Mobile: hình cao hơn video nhiều nên khung co lại vừa video, hết video thì trở lại. */
const LOP_KHI_PHAT =
  "has-data-dang-phat:border-ink has-data-dang-phat:bg-ink max-sm:has-data-dang-phat:p-0 max-sm:has-data-dang-phat:*:not-data-o-phat:hidden";

/**
 * Khung hình minh hoạ của một giải pháp, hoạt cảnh chỉ chạy khi đang nhìn thấy. Mỗi hình có vài nút cho khách bấm thử
 * (chọn câu hỏi, chọn thủ tục...); chưa bấm thì hình tự chạy như cũ. Khung render ở server, chỉ hình bên trong là client.
 * Có video thì NutVideo `tai={g.slug}` phát ngay trong khung này.
 * Là `@container`: hình bên trong đổi bố cục theo bề rộng khung này (`@md:`), không theo màn.
 */
export function HinhGiaiPhap({ g, className }: { g: GiaiPhap; className?: string }) {
  const Hinh = HINH[g.slug];
  if (!Hinh) return null;
  return (
    <KhiHien
      nhan={`Minh hoạ: ${g.loiIch}`}
      tuongTac
      className={cn("group/hinh @container relative grid place-items-center overflow-hidden rounded-3xl border border-line bg-white p-4 sm:min-h-112 sm:p-9", className, LOP_KHI_PHAT)}
    >
      <Hinh />
      {g.video ? <OPhat ten={g.slug} coThanh className="max-sm:data-dang-phat:relative max-sm:[&>video]:aspect-video max-sm:[&>iframe]:aspect-video" /> : null}
    </KhiHien>
  );
}
