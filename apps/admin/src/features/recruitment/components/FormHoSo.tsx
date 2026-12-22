"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { danhDauDaXem, luuHoSo } from "@/features/recruitment/actions";
import { TT_HO_SO } from "@/lib/trang-thai";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { VaoDauTrang } from "@/components/layout/VaoDauTrang";
import { NHAN_O, NUT_CHINH, O_NHAP } from "@/components/common/ui";

const LY_DO = ["Chưa có kinh nghiệm phù hợp", "Bài kiểm tra kỹ thuật chưa đạt yêu cầu", "Mức lương mong muốn vượt khung", "Ứng viên không đến phỏng vấn, không liên lạc được"];

interface Dau {
  trangThai: string;
  phongVan: { ngay: string; gio: string; nguoi: string[]; diaDiem: string };
  ketQua: { diem: string; nhanXet: string; lyDo: string };
}

/**
 * Xử lý hồ sơ: trạng thái, lịch phỏng vấn, kết quả. Mở hồ sơ “Mới” thì tự chuyển “Đã xem”.
 * `nguoi`: thành viên các phòng ban (Thông tin chung > Phòng ban); người đã hẹn từ trước vẫn hiện dù đã rời phòng.
 */
export function FormHoSo({ ma, dau, moi, nguoi }: { ma: string; dau: Dau; moi: boolean; nguoi: string[] }) {
  const [v, datV] = useState(dau);
  const { dang, tb, chay } = useHanhDong();
  useEffect(() => {
    if (moi) void danhDauDaXem(ma);
  }, [ma, moi]);
  const doi = JSON.stringify(v) !== JSON.stringify(dau);
  const pv = v.phongVan;
  const coPv = ["phong-van", "dat", "khong-dat"].includes(v.trangThai);
  const chon = [...dau.phongVan.nguoi.filter((n) => !nguoi.includes(n)), ...nguoi];
  return (
    <div className="space-y-4">
      <VaoDauTrang>
        {doi ? <span className="text-xs font-medium text-warn">Có thay đổi chưa lưu</span> : null}
        <button type="button" className={NUT_CHINH} disabled={dang || !doi} onClick={() => chay(() => luuHoSo(ma, { trangThai: v.trangThai, phongVan: coPv ? pv : null, ketQua: v.ketQua }))}>
          {dang ? "Đang lưu..." : "Lưu hồ sơ"}
        </button>
      </VaoDauTrang>
      <div className="sm:max-w-xs">
        <label htmlFor="hs-tt" className={NHAN_O}>
          Trạng thái
        </label>
        <select id="hs-tt" className={O_NHAP} value={v.trangThai} onChange={(e) => datV({ ...v, trangThai: e.target.value })}>
          {Object.entries(TT_HO_SO).map(([k, x]) => (
            <option key={k} value={k}>
              {x.ten}
            </option>
          ))}
        </select>
      </div>
      {coPv ? (
        <fieldset className="space-y-3 rounded-lg border border-line p-4">
          <legend className="px-1 text-sm font-semibold text-ink">Lịch phỏng vấn</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[10rem_8rem_minmax(0,1fr)]">
            <div>
              <label htmlFor="pv-ngay" className={NHAN_O}>
                Ngày
              </label>
              <input id="pv-ngay" type="date" className={O_NHAP} value={pv.ngay} onChange={(e) => datV({ ...v, phongVan: { ...pv, ngay: e.target.value } })} />
            </div>
            <div>
              <label htmlFor="pv-gio" className={NHAN_O}>
                Giờ
              </label>
              <input id="pv-gio" type="time" className={O_NHAP} value={pv.gio} onChange={(e) => datV({ ...v, phongVan: { ...pv, gio: e.target.value } })} />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label htmlFor="pv-dd" className={NHAN_O}>
                Địa điểm hoặc link họp
              </label>
              <input id="pv-dd" className={O_NHAP} value={pv.diaDiem} onChange={(e) => datV({ ...v, phongVan: { ...pv, diaDiem: e.target.value } })} />
            </div>
          </div>
          <div>
            <span className={NHAN_O}>Người phỏng vấn</span>
            {!chon.length ? (
              <p className="text-xs text-ink-3">
                Chưa có người để chọn. Thêm thành viên ở{" "}
                <Link href="/thong-tin#phong-ban" className="text-brand-chu hover:underline">
                  Hệ thống &gt; Thông tin &amp; SEO
                </Link>
                .
              </p>
            ) : null}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
              {chon.map((n) => (
                <label key={n} className="flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    className="accent-brand"
                    checked={pv.nguoi.includes(n)}
                    onChange={(e) => datV({ ...v, phongVan: { ...pv, nguoi: e.target.checked ? [...pv.nguoi, n] : pv.nguoi.filter((x) => x !== n) } })}
                  />
                  {n}
                </label>
              ))}
            </div>
          </div>
        </fieldset>
      ) : null}
      {v.trangThai === "dat" ? (
        <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
          <div>
            <label htmlFor="kq-diem" className={NHAN_O}>
              Điểm /10
            </label>
            <input id="kq-diem" className={O_NHAP} value={v.ketQua.diem} onChange={(e) => datV({ ...v, ketQua: { ...v.ketQua, diem: e.target.value } })} />
          </div>
          <div>
            <label htmlFor="kq-nx" className={NHAN_O}>
              Nhận xét
            </label>
            <input id="kq-nx" className={O_NHAP} value={v.ketQua.nhanXet} onChange={(e) => datV({ ...v, ketQua: { ...v.ketQua, nhanXet: e.target.value } })} />
          </div>
        </div>
      ) : null}
      {v.trangThai === "khong-dat" ? (
        <div>
          <label htmlFor="kq-ld" className={NHAN_O}>
            Lý do không đạt <span className="text-loi">*</span>
          </label>
          <input id="kq-ld" list="ly-do-kd" className={O_NHAP} value={v.ketQua.lyDo} onChange={(e) => datV({ ...v, ketQua: { ...v.ketQua, lyDo: e.target.value } })} />
          <datalist id="ly-do-kd">
            {LY_DO.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </div>
      ) : null}
      <DongThongBao tb={tb} />
      <p className="border-t border-line-nhat pt-3 text-xs text-ink-3">Hệ thống chưa gửi thư cho ứng viên (chưa có chức năng gửi thư); báo lịch, kết quả qua điện thoại hoặc email riêng.</p>
    </div>
  );
}
