"use client";

import Link from "next/link";
import { useState } from "react";
import { HopThoai } from "@/components/common/HopThoai";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import type { ChoDungAnh } from "@/lib/kieu";

const LINK = "inline-flex items-center gap-1 font-medium text-brand-chu hover:underline";

/**
 * Hai link của một chỗ dùng ảnh. "Xem trên web" là thẻ <a> thường với đường dẫn không có tên miền, vì web khách và quản trị
 * mở chung một host; "Sửa" dùng <Link> để tự thêm "/quan-tri".
 */
function HaiLink({ d }: { d: ChoDungAnh }) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {d.xem ? (
        <a href={d.xem} target="_blank" rel="noreferrer" className={LINK} aria-label={`Xem trên web: ${d.ten}`}>
          Xem trên web
          <BieuTuong ten="mo-ngoai" className="h-3 w-3" />
        </a>
      ) : null}
      {d.sua ? (
        <Link href={d.sua} className={LINK} aria-label={`Tới chỗ sửa: ${d.ten}`}>
          Tới chỗ sửa
          <BieuTuong ten="pen" className="h-3 w-3" />
        </Link>
      ) : null}
    </span>
  );
}

/** Ảnh đang dùng ở đâu: một chỗ thì hiện link ngay trên thẻ ảnh, nhiều chỗ thì bấm ra hộp chọn. */
export function ChoDung({ ten, dung }: { ten: string; dung: ChoDungAnh[] }) {
  const [mo, datMo] = useState(false);
  const mot = dung[0];
  if (!mot) return <span className="text-ink-3">Chưa dùng ở đâu</span>;
  if (dung.length === 1)
    return (
      <div className="w-full min-w-0 space-y-1">
        <p className="truncate text-ink-2" title={mot.ten}>
          {mot.ten}
        </p>
        <HaiLink d={mot} />
      </div>
    );
  return (
    <>
      <button type="button" aria-haspopup="dialog" className="inline-flex items-center gap-1 text-ink-2 hover:text-ink hover:underline" onClick={() => datMo(true)}>
        Đang dùng ở {dung.length} chỗ
        <BieuTuong ten="down" className="h-3 w-3" />
      </button>
      {mo ? (
        <HopThoai tieuDe={`Đang dùng ở ${dung.length} chỗ`} mo={<span className="break-all">{ten}</span>} dong={() => datMo(false)} rong="max-w-lg">
          <ul className="divide-y divide-line-nhat">
            {dung.map((d) => (
              <li key={`${d.ten}|${d.sua}`} className="space-y-1 py-2.5 text-sm">
                <p className="text-ink">{d.ten}</p>
                <HaiLink d={d} />
              </li>
            ))}
          </ul>
        </HopThoai>
      ) : null}
    </>
  );
}
