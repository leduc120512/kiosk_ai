"use client";

import Link from "@/components/common/Link";
import { usePathname, useSearchParams } from "next/navigation";
import type { TrangTomTat } from "@/features/content/queries";

/** Cột chọn trang, kèm số ô chữ và số chỗ đang ở bản nháp. Đang lọc "Đã sửa, chưa xuất bản" thì sang trang khác vẫn giữ lọc. */
export function DanhSachTrang({ ds }: { ds: TrangTomTat[] }) {
  const duong = usePathname();
  const loc = useSearchParams().get("loc") === "da-sua" ? "?loc=da-sua" : "";
  return (
    <ul className="cuon-manh flex gap-1 overflow-x-auto overflow-y-hidden p-2 lg:flex-col lg:overflow-visible">
      {ds.map((t) => {
        const dang = duong === `/noi-dung/${t.id}`;
        return (
          <li key={t.id} className="shrink-0">
            <Link
              href={`/noi-dung/${t.id}${loc}`}
              aria-current={dang ? "page" : undefined}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${dang ? "bg-brand-nhat font-medium text-brand-chu" : "text-ink hover:bg-soft"}`}
            >
              <span className="min-w-0 flex-1 truncate">{t.ten}</span>
              {t.soSua ? (
                <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-brand px-1.5 text-[0.6875rem] font-semibold text-tren-brand tabular-nums" title={`${t.soSua} chỗ đã sửa, chưa xuất bản`}>
                  {t.soSua}
                </span>
              ) : null}
              <span className={`text-xs tabular-nums ${dang ? "text-brand-chu" : "text-ink-3"}`}>{t.soO}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
