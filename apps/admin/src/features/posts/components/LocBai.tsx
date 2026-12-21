"use client";

import { BieuTuong } from "@/components/layout/bieu-tuong";
import { qt } from "@/lib/duong-goc";

const O = "h-9 rounded-lg border border-line bg-the text-sm text-ink focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

/** Ô tìm có kính lúp và ô chọn chuyên mục trên một hàng (form GET; đổi chuyên mục là lọc ngay, Enter ở ô tìm là tìm). */
export function LocBai({ tab, q, cm, dsChuDe }: { tab: string; q: string; cm: string; dsChuDe: readonly string[] }) {
  return (
    <form role="search" action={qt("/bai-viet")} className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
      {tab !== "tat-ca" ? <input type="hidden" name="tt" value={tab} /> : null}
      <div className="relative w-full sm:w-80">
        <label htmlFor="bv-q" className="sr-only">
          Tìm bài
        </label>
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3">
          <BieuTuong ten="tim" />
        </span>
        <input id="bv-q" name="q" type="search" defaultValue={q} placeholder="Tìm theo tiêu đề, đường dẫn" className={`${O} w-full pr-3 pl-9 placeholder:text-ink-3`} />
      </div>
      <label htmlFor="bv-cm" className="sr-only">
        Lọc chuyên mục
      </label>
      <select id="bv-cm" name="cm" defaultValue={cm} onChange={(e) => e.currentTarget.form?.requestSubmit()} className={`${O} w-full pr-8 pl-3 sm:w-52 ${cm ? "border-brand-vien text-brand-chu" : ""}`}>
        <option value="">Tất cả chuyên mục</option>
        {dsChuDe.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <button type="submit" className="sr-only">
        Lọc
      </button>
    </form>
  );
}
