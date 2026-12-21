"use client";

import { useState } from "react";
import { anhXem } from "@/lib/duong-anh";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_PHU, O_NHAP } from "@/components/common/ui";

export interface AnhChon {
  duong: string;
  ten: string;
  thuMuc: string;
  alt: string;
}

/** Chọn một ảnh trong thư viện (ảnh .webp của web). Chọn xong thì gợi ý luôn alt đã có của ảnh. */
export function ChonAnh({ ds, giaTri, doi }: { ds: AnhChon[]; giaTri: string; doi: (duong: string, alt: string) => void }) {
  const [mo, datMo] = useState(false);
  const [q, datQ] = useState("");
  const loc = ds.filter((a) => !q || a.duong.toLowerCase().includes(q.toLowerCase()) || a.alt.toLowerCase().includes(q.toLowerCase()));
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
          <button type="button" className={`${NUT_PHU} flex-1`} onClick={() => datMo(!mo)}>
            Đổi ảnh
          </button>
          <button type="button" className={NUT_PHU} onClick={() => doi("", "")}>
            Bỏ ảnh
          </button>
        </div>
      ) : null}
      {mo ? (
        <div className="space-y-2 rounded-xl border border-line p-2">
          <input type="search" className={O_NHAP} placeholder="Tìm tên ảnh, mô tả" value={q} onChange={(e) => datQ(e.target.value)} aria-label="Tìm ảnh" />
          <div className="cuon-manh grid max-h-72 grid-cols-3 gap-2 overflow-y-auto">
            {loc.map((a) => (
              <button
                key={a.duong}
                type="button"
                title={a.duong}
                onClick={() => {
                  doi(a.duong, a.alt);
                  datMo(false);
                }}
                className={`overflow-hidden rounded-lg border-2 ${a.duong === giaTri ? "border-brand" : "border-transparent hover:border-brand-vien"}`}
              >
                <img src={anhXem(a.duong)} alt={a.alt} loading="lazy" className="aspect-video w-full bg-soft object-cover" />
              </button>
            ))}
          </div>
          {!ds.length ? <p className="text-xs text-ink-3">Thư viện chưa có ảnh. Nạp dữ liệu ở Bảng tin.</p> : null}
        </div>
      ) : null}
    </div>
  );
}
