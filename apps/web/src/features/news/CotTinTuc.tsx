import Form from "next/form";
import Link from "next/link";
import { demChuDe } from "@kiosk-ai/shared/utils";
import { LOP_O_NHAP } from "@/components/ui/lop-o-nhap";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { DanhSachDongBai } from "./DongBai";
import type { TomTatBai } from "./TheBai";

const LOP_O = "rounded-2xl bg-white p-5 shadow-lg shadow-ink/5 sm:p-6";

interface CotTinTucProps {
  /** Bài liên quan, đã xếp sẵn. */
  ds: TomTatBai[];
  /** Mọi bài, để đếm theo chủ đề. */
  tatCa: Pick<TomTatBai, "chuDe">[];
  /** Chủ đề của bài đang đọc. */
  chuDe: string;
}

/** Cột bên trang bài viết: ô tìm, bài liên quan, chủ đề. Tìm và chọn chủ đề đều mở trang Tin tức đã lọc sẵn. */
export function CotTinTuc({ ds, tatCa, chuDe }: CotTinTucProps) {
  return (
    <aside aria-label={chu("Tin tức khác")} className="grid content-start gap-3 sm:gap-4">
      <Form action="/tin-tuc" role="search" aria-label={chu("Tìm bài viết")} className={cn(LOP_O, "relative")}>
        <input name="q" type="search" required aria-label={chu("Từ khoá")} placeholder={chu("Tìm bài viết")} autoComplete="off" className={cn(LOP_O_NHAP, "pr-12")} />
        <button type="submit" aria-label={chu("Tìm")} className="absolute inset-y-0 right-5 grid w-12 place-items-center text-brand sm:right-6">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </button>
      </Form>
      {ds.length > 0 ? (
        <section className={LOP_O}>
          <h2 className="mb-4 text-lg">{chu("Bài viết liên quan")}</h2>
          <DanhSachDongBai ds={ds} />
          <Link href="/tin-tuc" className="mt-4 inline-flex min-h-10 items-center text-sm font-medium text-brand hover:underline">
            {chu("Xem tất cả tin tức")}
          </Link>
        </section>
      ) : null}
      <section className={LOP_O}>
        <h2 className="mb-3.5 text-lg">{chu("Chủ đề")}</h2>
        <ul className="flex flex-wrap gap-2">
          {demChuDe(tatCa).map(({ ten, so }) => (
            <li key={ten}>
              <Link
                href={`/tin-tuc?chuDe=${encodeURIComponent(ten)}`}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors hover:border-ink",
                  ten === chuDe ? "border-brand-vien bg-brand-nhat font-medium text-brand" : "border-line text-txt",
                )}
              >
                {ten}
                <small className="text-xs text-mute">{so}</small>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
