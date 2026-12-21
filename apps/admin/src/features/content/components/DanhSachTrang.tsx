"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { TrangTomTat } from "@/features/content/queries";

/** Cột chọn trang trong Trang web, kèm số ô chữ và chấm vàng nếu có chỗ sửa. */
export function DanhSachTrang({ ds }: { ds: TrangTomTat[] }) {
  const duong = usePathname();
  return (
    <ul className="cuon-manh flex gap-1 overflow-x-auto p-2 sm:flex-col sm:overflow-visible">
      {ds.map((t) => {
        const dang = duong === `/noi-dung/${t.id}`;
        return (
          <li key={t.id} className="shrink-0">
            <Link
              href={`/noi-dung/${t.id}`}
              aria-current={dang ? "page" : undefined}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${dang ? "bg-brand-nhat font-medium text-brand-chu" : "text-ink hover:bg-soft"}`}
            >
              <span className="min-w-0 flex-1 truncate">{t.ten}</span>
              {t.soSua ? <span className="h-2 w-2 rounded-full bg-warn-vien" title={`${t.soSua} chỗ sửa chưa xuất bản`} /> : null}
              <span className={`text-xs tabular-nums ${dang ? "text-brand-chu" : "text-ink-3"}`}>{t.soO}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
