import type { ViDuGiaiPhap } from "@kiosk-web/shared/types";
import { Khoi } from "@/components/ui/Khoi";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";

/** Chữ cố định của khối, gom một chỗ để sau này tách ra i18n. */
const CHU = {
  tieuDeDau: "Ví dụ",
  tieuDeNhan: "thực tế",
  moTa: "Tình huống minh hoạ, giúp bạn hình dung giải pháp chạy thế nào trong từng ngành.",
  ghiChu: "Tình huống minh hoạ",
  dangGap: "Đang gặp",
  aiLam: "AI làm gì",
};

/**
 * "Ví dụ thực tế" ở trang chi tiết giải pháp: mỗi thẻ là một tình huống minh hoạ (ngành, việc đang gặp, AI làm gì).
 * Render ở server. Không có ví dụ thì không hiện khối (nguồn API có thể chưa trả trường này).
 */
export function KhoiViDu({ ds }: { ds?: ViDuGiaiPhap[] }) {
  if (!ds?.length) return null;
  return (
    <Khoi>
      <TieuDeKhoi
        tieuDe={
          <>
            {CHU.tieuDeDau} <span className="text-brand">{CHU.tieuDeNhan}</span>
          </>
        }
        moTa={CHU.moTa}
      />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-5">
        {ds.map((v, i) => (
          <article
            key={v.nganh}
            data-aos="fade-up"
            data-aos-delay={i * 80}
            className="grid content-start gap-4 rounded-3xl border border-line bg-white p-5 sm:gap-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[1.0625rem] sm:text-lg">{v.nganh}</h3>
              <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-mute">{CHU.ghiChu}</span>
            </div>
            <div className="grid gap-1.5">
              <p className="font-tieu-de text-[0.8125rem] font-semibold text-mute">{CHU.dangGap}</p>
              <p className="leading-relaxed text-txt">{v.tinhHuong}</p>
            </div>
            <div className="grid gap-1.5 rounded-2xl bg-brand-nhat p-4 sm:p-5">
              <p className="font-tieu-de text-[0.8125rem] font-semibold text-brand">{CHU.aiLam}</p>
              <p className="leading-relaxed text-ink">{v.aiLam}</p>
            </div>
          </article>
        ))}
      </div>
    </Khoi>
  );
}
