"use client";

import { useState } from "react";
import { boDau } from "@kiosk-ai/shared/utils";
import { anhXem } from "@/lib/duong-anh";
import { HopThoai } from "@/components/common/HopThoai";
import { O_NHAP } from "@/components/common/ui";
import type { AnhChon } from "./ChonAnh";

/** Hộp chọn một ảnh trong thư viện, tìm theo tên hoặc mô tả (gõ không dấu cũng được). */
export function HopChonAnh({ ds, giaTri, chon, dong }: { ds: AnhChon[]; giaTri: string; chon: (a: AnhChon) => void; dong: () => void }) {
  const [q, datQ] = useState("");
  const tu = boDau(q.trim().toLowerCase());
  const loc = ds.filter((a) => !tu || boDau(`${a.duong} ${a.alt}`.toLowerCase()).includes(tu));
  return (
    <HopThoai tieuDe="Chọn ảnh từ thư viện" mo="Cần ảnh khác thì tải lên ở mục Thư viện ảnh trước." dong={dong} rong="max-w-4xl">
      <input type="search" data-tieu-diem className={`${O_NHAP} mb-3`} placeholder="Tìm tên ảnh, mô tả" value={q} onChange={(e) => datQ(e.target.value)} aria-label="Tìm ảnh" />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {loc.map((a) => (
          <button
            key={a.duong}
            type="button"
            title={a.duong}
            aria-pressed={a.duong === giaTri}
            onClick={() => {
              chon(a);
              dong();
            }}
            className={`overflow-hidden rounded-lg border-2 text-left ${a.duong === giaTri ? "border-brand" : "border-transparent hover:border-brand-vien"}`}
          >
            <img src={anhXem(a.duong)} alt={a.alt} loading="lazy" className="aspect-video w-full bg-soft object-cover" />
            <span className="block truncate px-1.5 py-1 text-xs text-ink-2">{a.ten}</span>
          </button>
        ))}
      </div>
      {!loc.length ? <p className="py-10 text-center text-sm text-ink-3">{ds.length ? "Không có ảnh khớp từ khoá." : "Thư viện chưa có ảnh."}</p> : null}
    </HopThoai>
  );
}
