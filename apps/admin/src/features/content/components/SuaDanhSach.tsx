"use client";

import { useEffect, useRef, useState } from "react";
import { loiDanhSach } from "@kiosk-ai/shared/utils";
import { hoanTacDanhSach, luuDanhSach } from "@/features/content/actions";
import { ghiGoDo, xoaGoDo } from "@/features/content/go-do";
import { baoVaoO, maDong, useBaoDanhSach } from "@/features/content/kho-sua";
import type { CotDanhSach, DongDanhSach, KetQua } from "@/lib/kieu";
import { CanhBaoRoi } from "@/components/common/CanhBaoRoi";
import { HopXacNhan } from "@/components/common/HopThoai";
import { useGhiChuaLuu, useGhiLoi } from "@/components/common/chua-luu";
import { goiAnToan } from "@/lib/goi-an-toan";
import { NhanLuu } from "@/components/common/ThanhLuu";
import { DongThongBao } from "@/components/common/ThongBao";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CONG_CU_NHO, NUT_NHO } from "@/components/common/ui";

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

/** Danh sách lặp trong section (tính năng, các bước, gói giá, câu hỏi) dạng bảng sửa tại chỗ: thêm, xoá, đổi thứ tự. Lưu bằng nút Lưu nháp hoặc Xuất bản ở đầu trang. */
export function SuaDanhSach({ ds }: { ds: DuLieuDanhSach }) {
  const dangHien = ds.banNhap ?? ds.giaTri;
  const [dong, datDong] = useState<DongDanhSach[]>(dangHien);
  const [hoi, datHoi] = useState(false);
  const [loi, datLoi] = useState("");
  /** Mục đang hỏi xoá. */
  const [hoiXoa, datHoiXoa] = useState<number | null>(null);
  /** Danh sách vừa được sửa ở nơi khác: chờ người dùng chọn giữ bản nào. */
  const [trung, datTrung] = useState(false);
  const chuCu = JSON.stringify(dangHien);
  const chuMoi = JSON.stringify(dong);
  const doi = chuMoi !== chuCu;
  // Máy chủ trả bản mới (vừa lưu, hoàn tác): đang yên thì theo, đang sửa tiếp thì giữ.
  const [nen, datNen] = useState(chuCu);
  if (nen !== chuCu) {
    datNen(chuCu);
    if (chuMoi === nen) datDong(dangHien);
  }
  // Bản lúc bắt đầu sửa: gửi kèm khi lưu để backend biết danh sách có bị sửa ở nơi khác không.
  const luc = useRef(chuCu);
  useEffect(() => {
    if (!doi) luc.current = chuCu;
  });
  if (trung && !doi) datTrung(false);
  const loiNhap = doi ? loiDanhSach(ds, dong) : null;
  const luu = async (daChon = false): Promise<KetQua> => {
    if (loiNhap) return { ok: false, loi: loiNhap };
    if (trung && !daChon) return { ok: false, loi: "Danh sách vừa được sửa ở nơi khác, chọn giữ bản nào rồi lưu." };
    const kq = await goiAnToan(() => luuDanhSach(ds.id, dong, JSON.parse(luc.current) as DongDanhSach[]));
    if (kq.ok) luc.current = chuMoi;
    const biTrung = !kq.ok && !!kq.trung;
    datTrung(biTrung);
    datLoi(kq.ok || biTrung ? "" : kq.loi);
    return kq;
  };
  useGhiChuaLuu(`ds-${ds.id}`, doi, () => luu());
  useGhiLoi(`ds-${ds.id}`, !!loiNhap || trung);
  useBaoDanhSach(ds.id, dong, doi);
  const daGhi = useRef(false);
  useEffect(() => {
    if (doi) ghiGoDo(ds.id, chuMoi, luc.current);
    else if (daGhi.current) xoaGoDo(ds.id);
    daGhi.current = doi;
  }, [ds.id, chuMoi, doi]);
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
  // Mục còn trống thì xoá luôn, có chữ thì hỏi trước.
  const bamXoa = (i: number) => (Object.values(dong[i] ?? {}).some((v) => v.trim()) ? datHoiXoa(i) : xoa(i));

  // Nhiều cột quá thì bảng phải kéo ngang: chuyển mỗi mục thành một khối có nhãn trên từng ô.
  const theoThe = ds.cot.reduce((t, c) => t + (dai(c.k) ? 18 : 9), 0) > 20;
  const tenMuc = (r: DongDanhSach) => ds.cot.map((c) => r[c.k]?.trim()).find(Boolean) ?? "Mục mới";
  const maO = (i: number, k: string) => ({ id: `o-${maDong(ds.id, i, k)}`, onFocus: () => baoVaoO(maDong(ds.id, i, k)) });
  const oNhap = (r: DongDanhSach, i: number, c: CotDanhSach) =>
    dai(c.k) ? (
      <textarea {...maO(i, c.k)} aria-label={`${c.nhan}, mục ${i + 1}`} rows={2} className={`${O_BANG} max-h-60 [field-sizing:content]`} value={r[c.k] ?? ""} onChange={(e) => sua(i, c.k, e.target.value)} />
    ) : (
      <input {...maO(i, c.k)} aria-label={`${c.nhan}, mục ${i + 1}`} className={O_BANG} value={r[c.k] ?? ""} onChange={(e) => sua(i, c.k, e.target.value)} />
    );
  const nutDong = (i: number) => (
    <span className="inline-flex shrink-0">
      <button type="button" className={NUT_NHO} disabled={i === 0} onClick={() => doiCho(i, i - 1)} aria-label={`Đưa mục ${i + 1} lên`} title="Đưa lên">
        <BieuTuong ten="up" className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={NUT_NHO} disabled={i === dong.length - 1} onClick={() => doiCho(i, i + 1)} aria-label={`Đưa mục ${i + 1} xuống`} title="Đưa xuống">
        <BieuTuong ten="down" className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={`${NUT_NHO} hover:text-loi`} disabled={dong.length === 1} onClick={() => bamXoa(i)} aria-label={`Xoá mục ${i + 1}`} title={dong.length === 1 ? "Phải còn ít nhất 1 mục, xoá hết thì web trống khối này" : "Xoá mục"}>
        <BieuTuong ten="trash" className="h-4 w-4" />
      </button>
    </span>
  );

  return (
    <div className={`overflow-hidden rounded-xl border ${doi ? "border-warn-vien" : ds.banNhap ? "border-brand-vien" : "border-line"}`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-the px-4 py-2.5">
        <p className="text-sm font-semibold text-ink">Danh sách trong phần này</p>
        <span className="text-xs text-ink-3 tabular-nums">{dong.length} mục</span>
        {doi ? <NhanLuu tt="chua-luu" /> : ds.banNhap ? <NhanLuu tt="nhap" /> : null}
        {doi ? <span className="text-xs text-ink-3">Bấm Lưu nháp ở đầu trang để giữ</span> : null}
        {ds.banNhap || doi ? (
          <button type="button" className={`${NUT_CONG_CU_NHO} ml-auto`} onClick={() => (ds.banNhap ? datHoi(true) : datDong(ds.giaTri))}>
            <BieuTuong ten="hoan-tac" className="h-3.5 w-3.5" />
            Hoàn tác
          </button>
        ) : null}
      </div>
      <DongThongBao tb={loiNhap || loi ? { loi: true, chu: loiNhap ?? loi } : null} className="border-b border-line bg-loi-nhat px-4 py-2" />
      <CanhBaoRoi khi={doi} />
      {trung ? (
        <div role="alert" className="border-b border-line bg-warn-nhat px-4 py-2.5 text-xs text-warn">
          <p>Danh sách này vừa được sửa ở nơi khác (bản đó có {dangHien.length} mục), nên chưa lưu. Bạn giữ bản nào?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={NUT_CONG_CU_NHO} onClick={() => datDong(dangHien)}>
              Lấy bản đó
            </button>
            <button
              type="button"
              className={NUT_CONG_CU_NHO}
              onClick={() => {
                luc.current = chuCu;
                datTrung(false);
                void luu(true);
              }}
            >
              Giữ bản của tôi
            </button>
          </div>
        </div>
      ) : null}
      {hoiXoa !== null && dong[hoiXoa] ? (
        <HopXacNhan tieuDe={`Xoá mục ${hoiXoa + 1}?`} nut="Xoá mục" nguy lam={async () => ({ ok: true })} dong={() => datHoiXoa(null)} sau={() => xoa(hoiXoa)}>
          <p>“{tenMuc(dong[hoiXoa])}” sẽ không còn trong danh sách. Web chỉ đổi khi bạn xuất bản, trước đó vẫn bấm Hoàn tác được.</p>
        </HopXacNhan>
      ) : null}
      {hoi ? (
        <HopXacNhan tieuDe="Hoàn tác danh sách?" nut="Hoàn tác" nguy lam={() => hoanTacDanhSach(ds.id)} dong={() => datHoi(false)} sau={() => datDong(ds.giaTri)}>
          <p>Danh sách trở về như bản đang chạy trên web, bỏ mọi chỗ đã sửa trong danh sách này.</p>
        </HopXacNhan>
      ) : null}
      {theoThe ? (
        <div className="divide-y divide-line bg-the">
          {dong.map((r, i) => (
            <div key={i} className="px-4 py-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-md bg-soft px-1 text-xs font-semibold text-ink-2 tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{tenMuc(r)}</span>
                {nutDong(i)}
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-x-4 gap-y-3">
                {ds.cot.map((c) => (
                  <div key={c.k} className={`min-w-0 ${dai(c.k) ? "col-span-full" : ""}`}>
                    <span className="mb-1 block text-xs font-medium text-ink-2">{c.nhan}</span>
                    {oNhap(r, i, c)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <table className="block w-full bg-the text-sm sm:table">
          <thead className="hidden sm:table-header-group">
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
          <tbody className="block sm:table-row-group">
            {dong.map((r, i) => (
              <tr key={i} className="block border-b border-line-nhat p-2 align-top last:border-0 sm:table-row sm:p-0">
                <td className="hidden py-3 pl-4 text-xs text-ink-3 tabular-nums sm:table-cell">{i + 1}</td>
                {ds.cot.map((c) => (
                  <td key={c.k} className="block px-1.5 py-1.5 sm:table-cell">
                    <span className="mb-1 block text-xs font-medium text-ink-2 sm:hidden">{c.nhan}</span>
                    {oNhap(r, i, c)}
                  </td>
                ))}
                <td className="block py-1.5 pr-1.5 text-right whitespace-nowrap sm:table-cell sm:pr-3">{nutDong(i)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button type="button" onClick={them} className="flex w-full items-center gap-1.5 border-t border-line bg-the px-4 py-2.5 text-sm font-medium text-brand-chu transition hover:bg-soft">
        <BieuTuong ten="plus" className="h-4 w-4" />
        Thêm mục
      </button>
    </div>
  );
}
