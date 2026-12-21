"use client";

import { useTransition } from "react";
import { doiThuTuGiaiPhap } from "@/features/records/actions";
import { BieuTuong } from "@/components/layout/bieu-tuong";

const NUT = "grid h-7 w-7 place-items-center rounded-md text-ink-2 transition hover:bg-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-transparent";

/** Mũi tên lên, xuống đổi thứ tự giải pháp (nằm ngang ở cột thao tác, như màn Thiết lập danh mục của ERP). */
export function NutThuTu({ slug, dau, cuoi, ten }: { slug: string; dau: boolean; cuoi: boolean; ten: string }) {
  const [dang, batDau] = useTransition();
  return (
    <div className="flex items-center" aria-busy={dang || undefined}>
      <button type="button" className={NUT} disabled={dau || dang} onClick={() => batDau(async () => void (await doiThuTuGiaiPhap(slug, -1)))} aria-label={`Đưa “${ten}” lên trên`} title="Lên trên">
        <BieuTuong ten="up" className="h-4 w-4" />
      </button>
      <button type="button" className={NUT} disabled={cuoi || dang} onClick={() => batDau(async () => void (await doiThuTuGiaiPhap(slug, 1)))} aria-label={`Đưa “${ten}” xuống dưới`} title="Xuống dưới">
        <BieuTuong ten="down" className="h-4 w-4" />
      </button>
    </div>
  );
}
