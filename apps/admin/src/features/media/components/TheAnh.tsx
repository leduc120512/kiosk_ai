"use client";

import { useState } from "react";
import { suaAlt, xoaAnh } from "@/features/media/actions";
import { anhXem } from "@/lib/duong-anh";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { BieuTuong } from "@/components/layout/bieu-tuong";

/** Một ảnh trong thư viện: xem, chép đường dẫn, sửa alt, xem chỗ đang dùng, xoá (mềm) khi không còn dùng. */
export function TheAnh({ duong, ten, rong, cao, kb, alt, dung }: { duong: string; ten: string; rong: number; cao: number; kb: number; alt: string; dung: string[] }) {
  const [v, datV] = useState(alt);
  const [hoiXoa, datHoiXoa] = useState(false);
  const [chep, datChep] = useState(false);
  const { dang, tb, chay } = useHanhDong();
  return (
    <figure className="flex flex-col overflow-hidden rounded-lg border border-line bg-the transition hover:shadow-the-noi">
      <a href={anhXem(duong)} target="_blank" rel="noreferrer" className="block bg-soft" title="Mở ảnh cỡ thật">
        <img src={anhXem(duong)} alt={alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      </a>
      <figcaption className="flex flex-1 flex-col gap-2 p-2.5 text-xs">
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.8125rem] font-medium text-ink" title={duong}>
              {ten}
            </p>
            <p className="text-ink-3 tabular-nums">
              {rong}×{cao} · {kb} KB · {duong.startsWith("/images/") ? "Trong code web" : "Tải lên"}
            </p>
          </div>
          <button
            type="button"
            className="grid h-7 min-w-7 shrink-0 place-items-center rounded-md px-1 text-ink-3 transition hover:bg-soft hover:text-brand-chu"
            aria-label="Chép đường dẫn ảnh"
            title="Chép đường dẫn ảnh"
            onClick={() => {
              void navigator.clipboard.writeText(duong).catch(() => undefined);
              datChep(true);
            }}
          >
            {chep ? <span className="text-[0.6875rem] font-medium text-ok">Đã chép</span> : <BieuTuong ten="copy" className="h-4 w-4" />}
          </button>
        </div>
        <label className="sr-only" htmlFor={`alt-${duong}`}>
          Mô tả ảnh (alt)
        </label>
        <div className="flex gap-1">
          <input
            id={`alt-${duong}`}
            className={`h-8 w-full min-w-0 rounded-md border bg-the px-2 text-xs text-ink focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none ${!v ? "border-warn-vien placeholder:text-warn" : "border-line placeholder:text-ink-3"}`}
            placeholder={alt ? "Mô tả ảnh (alt)" : "Chưa có mô tả ảnh (alt)"}
            value={v}
            onChange={(e) => datV(e.target.value)}
          />
          {v !== alt ? (
            <button type="button" className="h-8 shrink-0 rounded-md bg-brand px-2.5 text-xs font-medium text-tren-brand transition hover:bg-brand-dam disabled:opacity-40" disabled={dang} onClick={() => chay(() => suaAlt(duong, v))}>
              Lưu
            </button>
          ) : null}
        </div>
        <div className="mt-auto flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
          <details className="min-w-0 flex-1">
            <summary className="cursor-pointer text-ink-2 hover:text-ink">{dung.length ? `Đang dùng ở ${dung.length} chỗ` : "Chưa dùng ở đâu"}</summary>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink-2">
              {dung.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </details>
          {!dung.length ? (
            hoiXoa ? (
              <span className="flex shrink-0 items-center gap-2">
                <button type="button" className="font-semibold text-loi hover:underline" disabled={dang} onClick={() => chay(() => xoaAnh(duong))}>
                  Xoá khỏi thư viện
                </button>
                <button type="button" className="text-ink-2 hover:underline" onClick={() => datHoiXoa(false)}>
                  Thôi
                </button>
              </span>
            ) : (
              <button type="button" className="shrink-0 text-loi hover:underline" onClick={() => datHoiXoa(true)} aria-label={`Xoá ảnh ${ten} khỏi thư viện`}>
                Xoá
              </button>
            )
          ) : null}
        </div>
        <DongThongBao tb={tb} />
      </figcaption>
    </figure>
  );
}
