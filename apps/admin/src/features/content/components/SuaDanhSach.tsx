"use client";

import { useState, useTransition } from "react";
import { hoanTacDanhSach, luuDanhSach } from "@/features/content/actions";
import type { CotDanhSach, DongDanhSach } from "@/lib/kieu";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NHAN_VANG, NUT_CHINH, NUT_NHO, NUT_PHU } from "@/components/common/ui";

export interface DuLieuDanhSach {
  id: string;
  cot: CotDanhSach[];
  cotNhieuDong: string[];
  giaTri: DongDanhSach[];
  banNhap: DongDanhSach[] | null;
}

const O_BANG =
  "block w-full resize-y rounded-lg border border-line bg-the px-2.5 py-1.5 text-sm leading-relaxed text-ink focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";
const TH = "px-3 py-2 text-left text-[0.6875rem] font-semibold tracking-wide whitespace-nowrap text-ink-3 uppercase";

/** Danh sách lặp trong section (tính năng, các bước, gói giá, câu hỏi) dạng bảng sửa tại chỗ: thêm, xoá, đổi thứ tự, rồi Lưu nháp. */
export function SuaDanhSach({ ds }: { ds: DuLieuDanhSach }) {
  const dangHien = ds.banNhap ?? ds.giaTri;
  const [dong, datDong] = useState<DongDanhSach[]>(dangHien);
  const [loi, datLoi] = useState<string | null>(null);
  const [dang, batDau] = useTransition();
  const doi = JSON.stringify(dong) !== JSON.stringify(dangHien);
  const dai = (k: string) => ds.cotNhieuDong.includes(k) || k === "dap" || k === "moTa";

  const sua = (i: number, k: string, v: string) => datDong(dong.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const doiCho = (i: number, j: number) => {
    const moi = [...dong];
    const [x] = moi.splice(i, 1);
    if (x) moi.splice(j, 0, x);
    datDong(moi);
  };
  const them = () => datDong([...dong, Object.fromEntries(ds.cot.map((c) => [c.k, ""]))]);
  const xoa = (i: number) => datDong(dong.filter((_, j) => j !== i));

  return (
    <div className={`overflow-hidden rounded-xl border ${ds.banNhap || doi ? "border-warn-vien" : "border-line"}`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-the px-4 py-2.5">
        <p className="text-sm font-semibold text-ink">Các mục lặp trong section</p>
        <span className="text-xs text-ink-3 tabular-nums">{dong.length} mục</span>
        {ds.banNhap ? <span className={NHAN_VANG}>Chưa xuất bản</span> : null}
        {doi ? <span className="text-xs text-warn">Có thay đổi chưa lưu</span> : null}
        <div className="ml-auto flex gap-2">
          {ds.banNhap ? (
            <button
              type="button"
              className={NUT_PHU}
              disabled={dang}
              onClick={() =>
                batDau(async () => {
                  await hoanTacDanhSach(ds.id);
                  datDong(ds.giaTri);
                })
              }
            >
              Hoàn tác
            </button>
          ) : null}
          <button
            type="button"
            className={NUT_CHINH}
            disabled={!doi || dang}
            onClick={() =>
              batDau(async () => {
                const kq = await luuDanhSach(ds.id, dong);
                datLoi(kq.ok ? null : kq.loi);
              })
            }
          >
            {dang ? "Đang lưu..." : "Lưu nháp"}
          </button>
        </div>
      </div>
      {loi ? <p className="border-b border-line bg-loi-nhat px-4 py-2 text-sm text-loi">{loi}</p> : null}
      <div className="cuon-manh overflow-x-auto bg-the">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className={`${TH} w-10 pl-4`}>
                STT
              </th>
              {ds.cot.map((c) => (
                <th key={c.k} scope="col" className={TH}>
                  {c.nhan}
                </th>
              ))}
              <th scope="col" className={`${TH} w-28 pr-4 text-right`}>
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            {dong.map((r, i) => (
              <tr key={i} className="border-b border-line-nhat align-top last:border-0">
                <td className="py-3 pl-4 text-xs text-ink-3 tabular-nums">{i + 1}</td>
                {ds.cot.map((c) => (
                  <td key={c.k} className={`px-1.5 py-1.5 ${dai(c.k) ? "min-w-72" : "min-w-36"}`}>
                    {dai(c.k) ? (
                      <textarea aria-label={`${c.nhan}, mục ${i + 1}`} rows={2} className={O_BANG} value={r[c.k] ?? ""} onChange={(e) => sua(i, c.k, e.target.value)} />
                    ) : (
                      <input aria-label={`${c.nhan}, mục ${i + 1}`} className={O_BANG} value={r[c.k] ?? ""} onChange={(e) => sua(i, c.k, e.target.value)} />
                    )}
                  </td>
                ))}
                <td className="py-1.5 pr-3 text-right whitespace-nowrap">
                  <button type="button" className={NUT_NHO} disabled={i === 0} onClick={() => doiCho(i, i - 1)} aria-label={`Đưa mục ${i + 1} lên`}>
                    <BieuTuong ten="up" className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className={NUT_NHO} disabled={i === dong.length - 1} onClick={() => doiCho(i, i + 1)} aria-label={`Đưa mục ${i + 1} xuống`}>
                    <BieuTuong ten="down" className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className={`${NUT_NHO} hover:text-loi`} onClick={() => xoa(i)} aria-label={`Xoá mục ${i + 1}`}>
                    <BieuTuong ten="trash" className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={them} className="flex w-full items-center gap-1.5 border-t border-line bg-the px-4 py-2.5 text-sm font-medium text-brand-chu transition hover:bg-soft">
        <BieuTuong ten="plus" className="h-4 w-4" />
        Thêm mục
      </button>
    </div>
  );
}
