"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { suaAlt, xoaAnh } from "@/features/media/actions";
import { anhXem } from "@/lib/duong-anh";
import { HopXacNhan } from "@/components/common/HopThoai";
import { NutChep } from "@/components/common/NutChep";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import type { ChoDungAnh } from "@/lib/kieu";
import { ChoDung } from "./ChoDung";

const HopThemAnh = dynamic(() => import("./HopThemAnh").then((m) => m.HopThemAnh), { ssr: false });

/** Một ảnh trong thư viện: xem, chép đường dẫn, sửa alt, mở chỗ đang dùng, đưa vào bài viết, xoá (mềm) khi không còn dùng. */
export function TheAnh({ duong, ten, rong, cao, kb, alt, dung }: { duong: string; ten: string; rong: number; cao: number; kb: number; alt: string; dung: ChoDungAnh[] }) {
  const [v, datV] = useState(alt);
  const [moThem, datMoThem] = useState(false);
  const [hoiXoa, datHoiXoa] = useState(false);
  const { dang, tb, chay } = useHanhDong();
  // Logo, dải ngang, ảnh đứng: hiện trọn ảnh, không cắt mép.
  const dai = rong / cao > 1.85 || rong / cao < 0.7;
  return (
    <figure className="flex flex-col overflow-hidden rounded-lg border border-line bg-the transition hover:shadow-the-noi">
      <a href={anhXem(duong)} target="_blank" rel="noreferrer" className="block bg-soft" title="Mở ảnh cỡ thật">
        <img src={anhXem(duong)} alt={alt} loading="lazy" className={`aspect-[4/3] w-full ${dai ? "object-contain p-3" : "object-cover"}`} />
      </a>
      <figcaption className="flex flex-1 flex-col gap-2 p-2.5 text-xs">
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.8125rem] font-medium text-ink" title={duong}>
              {ten}
            </p>
            <p className="text-ink-3 tabular-nums">
              {rong}×{cao} · {kb} KB
            </p>
          </div>
          <NutChep chu={duong} nhan="Sao chép đường dẫn ảnh" className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-3 transition hover:bg-soft hover:text-brand-chu" />
        </div>
        <label className="sr-only" htmlFor={`alt-${duong}`}>
          Mô tả ảnh
        </label>
        <div className="flex gap-1">
          <input
            id={`alt-${duong}`}
            className={`h-8 w-full min-w-0 rounded-md border bg-the px-2 text-xs text-ink focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none ${!v ? "border-warn-vien placeholder:text-warn" : "border-line placeholder:text-ink-3"}`}
            placeholder={alt ? "Mô tả ảnh" : "Chưa có mô tả ảnh"}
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
          <ChoDung ten={ten} dung={dung} />
          <span className="flex shrink-0 gap-2.5">
            <button type="button" className="font-medium text-brand-chu hover:underline" onClick={() => datMoThem(true)} aria-label={`Thêm ảnh ${ten} vào bài viết, trang`}>
              Thêm vào...
            </button>
            {!dung.length ? (
              <button type="button" className="text-loi hover:underline" onClick={() => datHoiXoa(true)} aria-label={`Xoá ảnh ${ten} khỏi thư viện`}>
                Xoá
              </button>
            ) : null}
          </span>
        </div>
        <DongThongBao tb={tb} />
        {moThem ? <HopThemAnh duong={duong} ten={ten} dong={() => datMoThem(false)} /> : null}
        {hoiXoa ? (
          <HopXacNhan tieuDe="Xoá ảnh khỏi thư viện?" nut="Xoá ảnh" nguy lam={() => xoaAnh(duong)} dong={() => datHoiXoa(false)}>
            <p>
              <b className="font-semibold break-all text-ink">{ten}</b> không còn trong thư viện để chọn nữa. Ảnh này chưa dùng ở trang nào.
            </p>
          </HopXacNhan>
        ) : null}
      </figcaption>
    </figure>
  );
}
