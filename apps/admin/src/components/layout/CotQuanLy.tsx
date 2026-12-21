import { Suspense } from "react";
import type { SoDem } from "@/features/dashboard/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { dangXuat } from "@/features/auth/actions";
import { BieuTuong } from "./bieu-tuong";
import { NavQuanLy } from "./NavQuanLy";

interface Props {
  so: SoDem | null;
  tenMien: string;
  urlWeb: string;
  xuatBanCuoi: Date | null;
}

/** Cột "Quản lý website" theo cột trái màn Đề xuất của ERP Long Đỗ: tên module, ô tìm, các mục, chân cột mở website. */
export function CotQuanLy({ so, tenMien, urlWeb, xuatBanCuoi }: Props) {
  return (
    <aside data-cot-quan-ly className="hidden w-64 shrink-0 flex-col border-r border-line bg-the sm:flex">
      <p className="px-5 pt-5 pb-4 text-xl font-bold tracking-tight">Quản lý website</p>
      <Suspense fallback={<div className="flex-1" />}>
        <NavQuanLy so={so} />
      </Suspense>
      <div className="border-t border-line p-4">
        <a href={urlWeb} target="_blank" rel="noopener" title={xuatBanCuoi ? `Xuất bản lần cuối ${ngayGio(xuatBanCuoi)}` : "Chưa xuất bản lần nào"} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-soft">
          <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-tone-slate text-tone-slate-fg">
            <BieuTuong ten="mo-ngoai" className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-ink">Mở website</span>
            <span className="flex items-center gap-1.5 text-xs text-ink-3">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${so ? "bg-ok-cham" : "bg-loi"}`} />
              <span className="truncate">{so ? tenMien : "Chưa kết nối dữ liệu"}</span>
            </span>
          </span>
          <span className="sr-only">(tab mới)</span>
        </a>
        <form action={dangXuat}>
          <button type="submit" className="mt-1 w-full rounded-lg px-3 py-1.5 text-left text-xs text-ink-3 transition hover:bg-soft hover:text-ink">
            Đăng xuất
          </button>
        </form>
      </div>
    </aside>
  );
}
