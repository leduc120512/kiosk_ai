"use client";

import Link from "@/components/common/Link";
import { useState, useTransition } from "react";
import { layYeuCauMoi, type YeuCauMoi } from "@/features/contacts/actions";
import { HopNoi } from "@/components/common/HopNoi";
import { ngayGio } from "@/lib/dinh-dang";
import { goiAnToan } from "@/lib/goi-an-toan";
import { BieuTuong } from "./bieu-tuong";

/** Chuông: bấm mở 5 yêu cầu khách mới nhất, danh sách chỉ lấy khi mở. `so`: tổng yêu cầu đang chờ. */
export function ChuongThongBao({ so }: { so: number }) {
  const [ds, datDs] = useState<YeuCauMoi[] | null>(null);
  const [loi, datLoi] = useState("");
  const [, batDau] = useTransition();
  const lay = () =>
    batDau(async () => {
      const kq = await goiAnToan(layYeuCauMoi);
      datLoi(kq.ok ? "" : kq.loi);
      if (kq.ok) datDs(kq.ds);
    });
  return (
    <HopNoi
      khiMo={lay}
      nhan={`Thông báo: ${so} yêu cầu khách mới`}
      rong="w-[min(22rem,calc(100vw-2rem))]"
      nut={
        <span title="Yêu cầu khách mới" className="relative grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-ink-3 transition hover:bg-soft hover:text-ink">
          <BieuTuong ten="chuong" className="h-5 w-5" />
          {so ? <span className="absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[0.625rem] font-bold text-tren-brand">{so > 9 ? "9+" : so}</span> : null}
        </span>
      }
    >
      <p className="mb-2 font-semibold text-ink">Yêu cầu khách mới</p>
      {loi ? (
        <p role="alert" className="py-3 text-loi">
          {loi}
        </p>
      ) : !ds ? (
        <div role="status" className="space-y-2">
          <span className="sr-only">Đang tải</span>
          {[0, 1, 2].map((i) => (
            <span key={i} className="block h-11 animate-pulse rounded-lg bg-line-nhat motion-reduce:animate-none" />
          ))}
        </div>
      ) : ds.length ? (
        <ul className="-mx-2">
          {ds.map((y) => (
            <li key={y._id}>
              <Link href={`/lien-he/${y._id}`} className="block rounded-lg px-2 py-2 transition hover:bg-soft">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium text-ink">{y.hoTen}</span>
                  <span className="shrink-0 text-xs text-ink-3 tabular-nums">{ngayGio(y.luc)}</span>
                </span>
                <span className="block truncate text-xs text-ink-2">{y.nhuCau}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-3 text-ink-3">Không có yêu cầu nào đang chờ.</p>
      )}
      <Link href="/lien-he?tt=moi" className="mt-2 block border-t border-line pt-3 text-center font-medium text-brand-chu hover:underline">
        Xem tất cả
      </Link>
    </HopNoi>
  );
}
