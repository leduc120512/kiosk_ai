import type { ComponentType } from "react";
import type { GiaiPhap } from "@kiosk-web/shared/types";
import { KhiHien } from "@/components/motion/KhiHien";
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

/**
 * Khung hình minh hoạ của một giải pháp, hoạt cảnh chỉ chạy khi đang nhìn thấy. Mỗi hình có vài nút cho khách bấm thử
 * (chọn câu hỏi, chọn thủ tục...); chưa bấm thì hình tự chạy như cũ. Khung render ở server, chỉ hình bên trong là client.
 * Là `@container`: hình bên trong đổi bố cục theo bề rộng khung này (`@md:`), không theo màn.
 */
export function HinhGiaiPhap({ g, className }: { g: GiaiPhap; className?: string }) {
  const Hinh = HINH[g.slug];
  if (!Hinh) return null;
  return (
    <KhiHien
      nhan={`Minh hoạ: ${g.loiIch}`}
      tuongTac
      className={cn("group/hinh @container grid place-items-center overflow-hidden rounded-3xl border border-line bg-white p-4 sm:min-h-112 sm:p-9", className)}
    >
      <Hinh />
    </KhiHien>
  );
}
