"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { anhXem } from "@/lib/duong-anh";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_PHU } from "@/components/common/ui";

const HopChonAnh = dynamic(() => import("./HopChonAnh").then((m) => m.HopChonAnh), { ssr: false });

export interface AnhChon {
  duong: string;
  ten: string;
  thuMuc: string;
  alt: string;
}

/** Chọn một ảnh trong thư viện (ảnh .webp của web). Chọn xong thì gợi ý luôn alt đã có của ảnh. */
export function ChonAnh({ ds, giaTri, doi }: { ds: AnhChon[]; giaTri: string; doi: (duong: string, alt: string) => void }) {
  const [mo, datMo] = useState(false);
  return (
    <div className="space-y-2">
      {giaTri ? (
        <img src={anhXem(giaTri)} alt="" className="h-40 w-full rounded-xl bg-soft object-cover" />
      ) : (
        <button type="button" onClick={() => datMo(true)} className="grid h-40 w-full place-items-center rounded-xl border-2 border-dashed border-line text-sm text-ink-2 hover:border-brand hover:text-brand-chu">
          <span className="text-center">
            <BieuTuong ten="anh" className="mx-auto h-6 w-6" />
            Chọn ảnh từ thư viện
          </span>
        </button>
      )}
      {giaTri ? (
        <div className="flex gap-2">
          <button type="button" className={`${NUT_PHU} flex-1`} onClick={() => datMo(true)}>
            <BieuTuong ten="pen" />
            Đổi ảnh
          </button>
          <button type="button" className={NUT_PHU} onClick={() => doi("", "")}>
            <BieuTuong ten="trash" />
            Bỏ ảnh
          </button>
        </div>
      ) : null}
      {mo ? (
        <HopChonAnh ds={ds} giaTri={giaTri} chon={(a) => doi(a.duong, a.alt)} dong={() => datMo(false)} />
      ) : null}
    </div>
  );
}
