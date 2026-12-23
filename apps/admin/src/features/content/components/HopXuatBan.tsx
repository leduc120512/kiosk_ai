"use client";

import { useEffect, useState } from "react";
import { dsChoXuatBan, xuatBanNoiDung } from "@/features/content/actions";
import { CanhBaoChuNhap } from "@/components/common/CanhBaoChuNhap";
import { ChanHop, HopThoai } from "@/components/common/HopThoai";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { NUT_CHINH, NUT_PHU } from "@/components/common/ui";
import { goiAnToan } from "@/lib/goi-an-toan";
import type { ChoSua } from "@/lib/kieu";
import { SoSanhSua } from "./SoSanhSua";

/** Xem lại mọi chỗ sửa trước khi đưa lên web, gom theo trang. Trang chưa muốn đưa lên thì bỏ chọn, chỗ sửa ở đó vẫn là bản nháp. */
export function HopXuatBan({ dong }: { dong: () => void }) {
  const [ds, datDs] = useState<ChoSua[] | null>(null);
  const [loiTai, datLoiTai] = useState("");
  const [bo, datBo] = useState<ReadonlySet<string>>(new Set());
  const { dang, tb, chay } = useHanhDong();
  useEffect(() => {
    let con = true;
    void goiAnToan(dsChoXuatBan).then((kq) => {
      if (!con) return;
      if (kq.ok) datDs(kq.ds);
      else datLoiTai(kq.loi);
    });
    return () => {
      con = false;
    };
  }, []);

  const trang = [...Map.groupBy(ds ?? [], (c) => c.trang)];
  const chon = (ds ?? []).filter((c) => !bo.has(c.trang));
  return (
    <HopThoai tieuDe="Xuất bản lên web?" mo="Khách thấy ngay sau khi xuất bản. Xem lại từng chỗ trước khi đưa lên." dong={dong} khoaDong={dang} rong="max-w-2xl">
      {loiTai ? <DongThongBao tb={{ loi: true, chu: loiTai }} /> : null}
      {!ds && !loiTai ? (
        <p role="status" className="animate-pulse py-6 text-center text-sm text-ink-3">
          Đang lấy danh sách chỗ sửa...
        </p>
      ) : null}
      {ds && !ds.length ? <p className="py-6 text-center text-sm text-ink-3">Không còn chỗ sửa nào chờ xuất bản.</p> : null}
      <div className="space-y-3">
        {trang.map(([id, cua]) => (
          <section key={id} className={`rounded-xl border border-line ${bo.has(id) ? "opacity-60" : ""}`}>
            <label className="flex cursor-pointer items-center gap-2.5 border-b border-line bg-soft px-4 py-2.5 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 shrink-0 accent-brand"
                checked={!bo.has(id)}
                disabled={dang}
                onChange={(e) => {
                  const moi = new Set(bo);
                  if (e.target.checked) moi.delete(id);
                  else moi.add(id);
                  datBo(moi);
                }}
              />
              <span className="font-semibold text-ink">{cua[0]?.noi.split(" › ")[0]}</span>
              <span className="text-xs text-ink-3 tabular-nums">{cua.length} chỗ sửa</span>
            </label>
            <div className="divide-y divide-line-nhat px-4">
              {cua.map((c) => (
                <SoSanhSua key={c.id} c={c} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <CanhBaoChuNhap giaTri={chon.filter((c) => !c.trang.startsWith("chinh-sach")).map((c) => c.moi)} />
      <DongThongBao tb={tb} className="mt-3" />
      <div className="sticky -bottom-5 -mb-5 bg-the pb-5 *:mt-3 *:pt-3 *:border-t *:border-line">
        <ChanHop>
          <button type="button" data-tieu-diem className={NUT_PHU} disabled={dang} onClick={dong}>
            Để sau
          </button>
          <button type="button" className={NUT_CHINH} disabled={dang || !chon.length} onClick={() => chay(() => xuatBanNoiDung(chon.map((c) => c.id)), dong)}>
            {dang ? "Đang xuất bản..." : `Xuất bản ${chon.length} chỗ sửa`}
          </button>
        </ChanHop>
      </div>
    </HopThoai>
  );
}
