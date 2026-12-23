import Form from "next/form";
import { TU_KHOA_TOI_DA } from "@kiosk-ai/shared/utils";
import { NutBam, NutLienKet } from "@/components/ui/NutBam";
import { TieuDeTrang } from "@/components/ui/TieuDeTrang";
import { chu } from "@/lib/chu";

const layGoiY = () => [
  { nhan: chu("Giải pháp"), duongDan: "/giai-phap" },
  { nhan: chu("Tin tức"), duongDan: "/tin-tuc" },
  { nhan: chu("Tuyển dụng"), duongDan: "/tuyen-dung" },
  { nhan: chu("Liên hệ"), duongDan: "/#lien-he" },
];

/** Nội dung trang 404 của web khách (không gồm header, chân trang): ô tìm kiếm và link gợi ý. Gọi SAU `await napChung()`. */
export function NoiDung404() {
  return (
    <section className="khung grid min-h-[60svh] place-content-center justify-items-center gap-4 py-14 text-center sm:py-20">
      <p className="text-sm font-semibold text-brand">404</p>
      <TieuDeTrang>{chu("Không tìm thấy trang")}</TieuDeTrang>
      <p className="text-txt">{chu("Trang bạn tìm không có hoặc đã được chuyển đi.")}</p>
      <Form action="/tim-kiem" role="search" className="mt-2 flex w-full max-w-120 items-center gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">{chu("Từ khoá")}</span>
          <input
            name="q"
            type="search"
            enterKeyHint="search"
            required
            maxLength={TU_KHOA_TOI_DA}
            placeholder={chu("Bạn muốn tìm gì?")}
            autoComplete="off"
            className="h-12 w-full rounded-full border border-line bg-white px-5 text-base text-ink placeholder:text-mute focus:border-brand focus:ring-[0.1875rem] focus:ring-brand/15 focus:outline-none"
          />
        </label>
        <NutBam type="submit" className="h-12 flex-none">
          {chu("Tìm")}
        </NutBam>
      </Form>
      <ul aria-label={chu("Trang gợi ý")} className="mt-2 flex flex-wrap justify-center gap-2">
        {layGoiY().map((g) => (
          <li key={g.duongDan}>
            <NutLienKet href={g.duongDan} kieu="vien" className="min-h-11">
              {g.nhan}
            </NutLienKet>
          </li>
        ))}
      </ul>
    </section>
  );
}
