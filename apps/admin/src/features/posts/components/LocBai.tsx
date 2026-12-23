"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { BieuTuong } from "@/components/layout/bieu-tuong";

const O = "h-9 rounded-lg border border-line bg-the text-sm text-ink focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

/** Ô tìm có kính lúp và ô chọn chuyên mục trên một hàng: gõ dừng 300ms là lọc, đổi chuyên mục là lọc ngay. */
export function LocBai({ tab, q, cm, dsChuDe }: { tab: string; q: string; cm: string; dsChuDe: readonly string[] }) {
  const r = useRouter();
  const [chu, datChu] = useState(q);
  const [qTruoc, datQTruoc] = useState(q);
  /** Từ khoá ô này vừa gửi: địa chỉ đổi thành từ khác (bấm Bỏ lọc, lùi trang) thì mới thay chữ trong ô. */
  const [daGui, datDaGui] = useState(q);
  const [dang, batDau] = useTransition();
  const hen = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hen.current), []);
  if (q !== qTruoc) {
    datQTruoc(q);
    if (q !== daGui) {
      datChu(q);
      datDaGui(q);
    }
  }
  const loc = (tu: string, chuyenMuc: string) => {
    window.clearTimeout(hen.current);
    const t = tu.trim().slice(0, 80);
    datDaGui(t);
    const p = new URLSearchParams({ ...(tab !== "tat-ca" ? { tt: tab } : {}), ...(chuyenMuc ? { cm: chuyenMuc } : {}), ...(t ? { q: t } : {}) });
    batDau(() => r.replace(`/bai-viet?${p}`, { scroll: false }));
  };
  return (
    <form
      role="search"
      aria-busy={dang}
      onSubmit={(e) => {
        e.preventDefault();
        loc(chu, cm);
      }}
      className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap"
    >
      <div className="relative w-full sm:w-80">
        <label htmlFor="bv-q" className="sr-only">
          Tìm bài
        </label>
        <span className={`pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3 ${dang ? "animate-pulse" : ""}`}>
          <BieuTuong ten="tim" />
        </span>
        <input
          id="bv-q"
          name="q"
          type="search"
          value={chu}
          onChange={(e) => {
            const v = e.target.value;
            datChu(v);
            window.clearTimeout(hen.current);
            hen.current = window.setTimeout(() => loc(v, cm), 300);
          }}
          placeholder="Tìm theo tiêu đề, đường dẫn"
          className={`${O} w-full pr-3 pl-9 placeholder:text-ink-3`}
        />
      </div>
      <label htmlFor="bv-cm" className="sr-only">
        Lọc chuyên mục
      </label>
      <select id="bv-cm" name="cm" value={cm} onChange={(e) => loc(chu, e.target.value)} className={`${O} w-full pr-8 pl-3 sm:w-52 ${cm ? "border-brand-vien text-brand-chu" : ""}`}>
        <option value="">Tất cả chuyên mục</option>
        {dsChuDe.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
    </form>
  );
}
