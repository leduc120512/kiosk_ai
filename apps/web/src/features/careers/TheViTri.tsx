import Link from "next/link";
import type { ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { dinhDangLuong } from "@kiosk-ai/shared/utils";
import { chu } from "@/lib/chu";
import { NhanTuyen } from "./NhanTuyen";

/** Thẻ một vị trí trong danh sách: nhãn, tên, ba dòng thông tin. Cả thẻ là link sang trang chi tiết. */
export function TheViTri({ v }: { v: ViTriTuyenDung }) {
  const thongTin = [
    { nhan: chu("Địa điểm"), giaTri: v.diaDiem },
    { nhan: chu("Mức lương"), giaTri: dinhDangLuong(v.luong) },
    { nhan: chu("Kinh nghiệm"), giaTri: v.kinhNghiem },
  ].filter((t) => t.giaTri);
  return (
    <article className="group relative isolate flex h-full w-full flex-col items-start rounded-2xl bg-white p-5 shadow-lg shadow-ink/5 transition duration-300 active:scale-[0.98] hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-brand/12 sm:p-7">
      <NhanTuyen gap={v.tuyenGap} />
      <h3 className="mt-3.5 mb-6 text-lg leading-snug transition-colors duration-300 group-hover:text-brand sm:mb-9 sm:text-xl">
        {/* Vùng bấm phủ cả thẻ. z-1: nằm trên khối thông tin (relative) bên dưới, không thì bấm "Xem chi tiết" không ăn. */}
        <Link href={`/tuyen-dung/${v.id}`} className="after:absolute after:inset-0 after:z-1 after:rounded-2xl">
          {v.ten}
        </Link>
      </h3>
      <div className="relative mt-auto w-full">
        <dl className="grid gap-2 text-[0.9375rem]">
          {thongTin.map((t) => (
            <div key={t.nhan} className="flex gap-2 last:pr-28">
              <dt className="flex-none text-mute">{t.nhan}:</dt>
              <dd className="font-semibold">{t.giaTri}</dd>
            </div>
          ))}
        </dl>
        <span aria-hidden="true" className="absolute right-0 bottom-0 inline-flex items-center gap-1.5 text-sm font-semibold text-brand sm:text-[0.9375rem]">
          {chu("Xem chi tiết")}
          <svg
            viewBox="0 0 24 24"
            className="size-4.5 fill-none stroke-current stroke-[1.8] transition-transform duration-300 [stroke-linecap:round] [stroke-linejoin:round] group-hover:translate-x-1"
          >
            <path d="M4 12h16M14 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </article>
  );
}
