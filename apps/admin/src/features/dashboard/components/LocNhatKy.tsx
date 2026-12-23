"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import { LOAI_NHAT_KY } from "@kiosk-ai/shared/utils";
import { ONgay } from "@/components/common/ONgay";
import { tenNguoiLam } from "@/lib/dinh-dang";

const O = "h-9 w-full rounded-lg border border-line bg-the px-3 text-sm text-ink focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none sm:w-auto";

/** Lọc Nhật ký theo người, loại hoạt động, khoảng ngày: đổi ô nào là lọc ngay. */
export function LocNhatKy({ dsNguoi, loc }: { dsNguoi: string[]; loc: { ai: string; loai: string; tu: string; den: string } }) {
  const r = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [dang, batDau] = useTransition();
  const doi = () => {
    if (!form.current) return;
    const p = new URLSearchParams([...new FormData(form.current)].flatMap(([k, v]) => (typeof v === "string" && v ? [[k, v]] : [])));
    batDau(() => r.replace(`/nhat-ky?${p}`, { scroll: false }));
  };
  return (
    <form ref={form} key={JSON.stringify(loc)} role="search" aria-label="Lọc nhật ký" aria-busy={dang} onSubmit={(e) => e.preventDefault()} className="mb-4 flex flex-wrap items-center gap-2">
      <select name="ai" aria-label="Người làm" defaultValue={loc.ai} onChange={doi} className={O}>
        <option value="">Mọi người</option>
        {dsNguoi.map((n) => (
          <option key={n} value={n}>
            {tenNguoiLam(n)}
          </option>
        ))}
      </select>
      <select name="loai" aria-label="Loại hoạt động" defaultValue={loc.loai} onChange={doi} className={O}>
        <option value="">Mọi hoạt động</option>
        {Object.entries(LOAI_NHAT_KY).map(([k, x]) => (
          <option key={k} value={k}>
            {x.ten}
          </option>
        ))}
      </select>
      {/* Lọc khi rời ô hoặc chọn trên lịch: gõ tay từng số năm không bị cắt ngang. */}
      <label className="flex w-full items-center gap-2 text-sm text-ink-2 sm:w-auto">
        <span className="w-14 shrink-0 sm:w-auto">Từ ngày</span>
        <ONgay name="tu" max={loc.den || undefined} defaultValue={loc.tu} onChange={(e) => /^2\d{3}/.test(e.target.value) && doi()} onBlur={(e) => e.target.value !== loc.tu && doi()} className={O} />
      </label>
      <label className="flex w-full items-center gap-2 text-sm text-ink-2 sm:w-auto">
        <span className="w-14 shrink-0 sm:w-auto">đến ngày</span>
        <ONgay name="den" min={loc.tu || undefined} defaultValue={loc.den} onChange={(e) => /^2\d{3}/.test(e.target.value) && doi()} onBlur={(e) => e.target.value !== loc.den && doi()} className={O} />
      </label>
      {loc.ai || loc.loai || loc.tu || loc.den ? (
        <Link href="/nhat-ky" className="text-xs font-medium text-ink-2 hover:text-brand-chu hover:underline">
          Bỏ lọc
        </Link>
      ) : null}
    </form>
  );
}
