"use client";

import { useState } from "react";
import { khoiPhucChu, layChiTietNhatKy } from "@/features/content/actions";
import { SoSanhSua } from "@/features/content/components/SoSanhSua";
import { ChanHop, HopThoai } from "@/components/common/HopThoai";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { NUT_CHINH, NUT_PHU } from "@/components/common/ui";
import type { ChoSua } from "@/lib/kieu";

/** Nút ở dòng nhật ký xuất bản: xem từng chỗ đã đổi (chữ cũ, chữ mới), đưa chữ cũ về bản nháp. */
export function ChiTietNhatKy({ id, so }: { id: string; so: number }) {
  const [ds, datDs] = useState<ChoSua[] | null>(null);
  const tai = useHanhDong({ loiNoi: true });
  const { dang, tb, chay } = useHanhDong();
  const mo = () =>
    tai.chay(async () => {
      const kq = await layChiTietNhatKy(id);
      if (kq.ok) datDs(kq.ds);
      return kq.ok ? { ok: true } : kq;
    });
  return (
    <>
      <button type="button" disabled={tai.dang} onClick={mo} className="mt-1 text-xs font-medium text-brand-chu hover:underline disabled:opacity-50">
        {tai.dang ? "Đang mở..." : `Xem ${so} chỗ đã đổi`}
      </button>
      {ds ? (
        <HopThoai tieuDe={`${so} chỗ đã đổi`} mo="Gạch đỏ là chữ cũ, xanh là chữ đã đưa lên web." dong={() => datDs(null)} khoaDong={dang} rong="max-w-2xl">
          <div className="divide-y divide-line-nhat rounded-xl border border-line px-4">
            {ds.map((c) => (
              <SoSanhSua key={c.id} c={c} />
            ))}
          </div>
          <DongThongBao tb={tb} className="mt-3" />
          <p className="mt-3 text-xs text-ink-3">Khôi phục chỉ đưa bản cũ về bản nháp. Web chỉ đổi khi bạn xem lại rồi xuất bản.</p>
          <ChanHop>
            <button type="button" data-tieu-diem className={NUT_PHU} disabled={dang} onClick={() => datDs(null)}>
              Đóng
            </button>
            <button type="button" className={NUT_CHINH} disabled={dang} onClick={() => chay(() => khoiPhucChu(id), () => datDs(null))}>
              {dang ? "Đang làm..." : "Khôi phục chữ cũ"}
            </button>
          </ChanHop>
        </HopThoai>
      ) : null}
    </>
  );
}
