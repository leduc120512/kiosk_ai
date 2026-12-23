import Image from "next/image";
import type { ComponentType } from "react";
import type { GiaiPhap } from "@kiosk-ai/shared/types";
import { KhiHien } from "@/components/motion/KhiHien";
import { OPhat } from "@/features/video/OPhat";
import { VideoTuPhat } from "@/features/video/VideoTuPhat";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { HinhAiRieng } from "./illustrations/HinhAiRieng";
import { HinhChatbot } from "./illustrations/HinhChatbot";
import { HinhChungTu } from "./illustrations/HinhChungTu";
import { HinhKiosk } from "./illustrations/HinhKiosk";
import { HinhQuyTrinh } from "./illustrations/HinhQuyTrinh";
import { HinhTroLy } from "./illustrations/HinhTroLy";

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

/** Khung hình đang là video tự phát: nút "Xem video" cạnh đó thừa nên ẩn. */
export const laKhungVideo = (g: GiaiPhap) => g.loaiKhung === "video" && !!g.video;

/**
 * Khung hình của một giải pháp, chọn ở quản trị (`loaiKhung`): video tự phát, ảnh, hoặc hình minh hoạ có chữ (mặc định,
 * cũng là bản thay khi video, ảnh đã chọn không có). Với hình minh hoạ, hoạt cảnh chỉ chạy khi đang nhìn thấy. Mỗi hình có vài nút cho khách bấm thử
 * (chọn câu hỏi, chọn thủ tục...); chưa bấm thì hình tự chạy như cũ. Khung render ở server, chỉ hình bên trong là client.
 * Có video thì NutVideo `tai={g.slug}` phát ngay trong khung này.
 * Là `@container`: hình bên trong đổi bố cục theo bề rộng khung này (`@md:`), không theo màn.
 */
export function HinhGiaiPhap({ g, className }: { g: GiaiPhap; className?: string }) {
  if (laKhungVideo(g) && g.video) return <VideoTuPhat v={g.video} className={className} />;
  if (g.loaiKhung === "anh" && g.anh) {
    return (
      <div className={cn("relative aspect-4/3 overflow-hidden rounded-3xl border border-line bg-soft", className)}>
        <Image src={g.anh} alt={g.moTaAnh ?? ""} fill sizes="(min-width: 40rem) 42vw, 92vw" className="object-cover" />
        {g.video ? <OPhat ten={g.slug} coThanh /> : null}
      </div>
    );
  }
  const Hinh = HINH[g.slug];
  if (!Hinh) return null;
  return (
    <KhiHien
      nhan={chu("Minh hoạ: {loiIch}", { loiIch: g.loiIch })}
      tuongTac
      className={cn("group/hinh @container relative grid place-items-center overflow-hidden rounded-3xl border border-line bg-white p-4 sm:min-h-112 sm:p-9", className, LOP_KHI_PHAT)}
    >
      <Hinh />
      {g.video ? <OPhat ten={g.slug} coThanh className="max-sm:data-dang-phat:relative max-sm:[&>video]:aspect-video max-sm:[&>iframe]:aspect-video" /> : null}
    </KhiHien>
  );
}
