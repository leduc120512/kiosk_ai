"use client";

import Link from "next/link";
import { useState } from "react";
import { luuYeuCau } from "@/features/contacts/actions";
import { TT_YEU_CAU } from "@/lib/trang-thai";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { VaoDauTrang } from "@/components/layout/VaoDauTrang";
import { NHAN_O, NUT_CHINH, O_NHAP } from "@/components/common/ui";

/**
 * Phần "Xử lý" của một yêu cầu: trạng thái, người phụ trách, ghi chú nội bộ. Nút lưu ở đầu trang.
 * `nguoi`: thành viên các phòng ban (Thông tin chung > Phòng ban). Người đang phụ trách đã rời phòng thì vẫn hiện để giữ.
 */
export function FormXuLyYeuCau({ ma, trangThai, phuTrach, ghiChu, nguoi }: { ma: string; trangThai: string; phuTrach: string; ghiChu: string; nguoi: string[] }) {
  const [v, datV] = useState({ trangThai, phuTrach, ghiChu });
  const { dang, tb, chay } = useHanhDong();
  const chon = phuTrach && !nguoi.includes(phuTrach) ? [phuTrach, ...nguoi] : nguoi;
  const doi = v.trangThai !== trangThai || v.phuTrach !== phuTrach || v.ghiChu !== ghiChu;
  return (
    <div className="space-y-4">
      <VaoDauTrang>
        <button type="button" className={NUT_CHINH} disabled={dang || !doi} onClick={() => chay(() => luuYeuCau(ma, v))}>
          {dang ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </VaoDauTrang>
      <div>
        <label htmlFor="yc-tt" className={NHAN_O}>
          Trạng thái
        </label>
        <select id="yc-tt" className={O_NHAP} value={v.trangThai} onChange={(e) => datV({ ...v, trangThai: e.target.value })}>
          {Object.entries(TT_YEU_CAU).map(([k, x]) => (
            <option key={k} value={k}>
              {x.ten}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="yc-pt" className={NHAN_O}>
          Người phụ trách
        </label>
        <select id="yc-pt" className={O_NHAP} value={v.phuTrach} onChange={(e) => datV({ ...v, phuTrach: e.target.value })}>
          <option value="">Chưa giao</option>
          {chon.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        {!nguoi.length ? (
          <p className="mt-1 text-xs text-ink-3">
            Chưa có người để giao. Thêm thành viên ở{" "}
            <Link href="/thong-tin#phong-ban" className="text-brand-chu hover:underline">
              Hệ thống &gt; Thông tin &amp; SEO
            </Link>
            .
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="yc-gc" className={NHAN_O}>
          Ghi chú nội bộ
        </label>
        <textarea id="yc-gc" rows={4} maxLength={1000} className={O_NHAP} placeholder="Chỉ người trong công ty thấy" value={v.ghiChu} onChange={(e) => datV({ ...v, ghiChu: e.target.value })} />
      </div>
      {doi ? <p className="text-xs text-warn">Có thay đổi chưa lưu.</p> : null}
      <DongThongBao tb={tb} />
    </div>
  );
}
