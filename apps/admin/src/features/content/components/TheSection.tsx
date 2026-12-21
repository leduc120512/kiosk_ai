"use client";

import Link from "next/link";
import { useState } from "react";
import { tenPhan, TEN_MUC } from "@/features/content/ten-phan";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NHAN_VANG } from "@/components/common/ui";
import { DongChu, type DuLieuOChu } from "./OChu";
import { SuaDanhSach, type DuLieuDanhSach } from "./SuaDanhSach";

export interface DuLieuSection {
  id: string;
  ten: string;
  mo: string;
  muc?: string;
  o: (DuLieuOChu & { tep: string })[];
  ds?: DuLieuDanhSach;
}

const TOI_DA = 40;

/**
 * Một section là một nhóm dòng (tbody) trong bảng Trang web: dòng đầu nhóm bấm để thu gọn,
 * rồi các ô chữ, chia nhỏ theo phần (banner, form...) nếu section có nhiều phần, danh sách lặp ở cuối.
 */
export function NhomSection({ s, so }: { s: DuLieuSection; so: number }) {
  const [mo, datMo] = useState(true);
  const [hetCa, datHetCa] = useState(false);
  const soSua = s.o.filter((o) => o.banNhap !== null).length + (s.ds?.banNhap ? 1 : 0);
  const hien = hetCa ? s.o : s.o.slice(0, TOI_DA);
  const nhieuPhan = new Set(s.o.map((o) => o.tep)).size > 1;

  return (
    <tbody id={`sec-${s.id}`} className="scroll-mt-20">
      <tr className="border-y border-line bg-soft/70">
        <td colSpan={4} className="p-0">
          <button type="button" aria-expanded={mo} onClick={() => datMo(!mo)} className="flex w-full items-center gap-3 px-5 py-2.5 text-left transition hover:bg-soft">
            <span className="grid h-6 min-w-6 place-items-center rounded-md bg-brand-nhat px-1 text-xs font-bold text-brand-chu tabular-nums">{so}</span>
            <span className="min-w-0 flex-1">
              <span className="font-semibold text-ink">{s.ten}</span>
              <span className="ml-2 hidden text-xs text-ink-3 sm:inline">{s.mo}</span>
            </span>
            {soSua ? <span className={NHAN_VANG}>{soSua} chỗ sửa</span> : null}
            <span className="shrink-0 text-xs text-ink-3 tabular-nums">
              {s.o.length} ô chữ{s.ds ? ` · ${(s.ds.banNhap ?? s.ds.giaTri).length} mục` : ""}
            </span>
            <BieuTuong ten="down" className={`h-3.5 w-3.5 shrink-0 text-ink-3 transition-transform ${mo ? "" : "-rotate-90"}`} />
          </button>
        </td>
      </tr>
      {mo ? (
        <>
          {s.muc ? (
            <tr>
              <td colSpan={4} className="px-5 pt-3 pb-1">
                <p className="rounded-lg bg-brand-nhat px-3 py-2 text-xs text-brand-chu">
                  Nội dung từng mục sửa ở{" "}
                  <Link href={`/${s.muc}`} className="font-semibold underline">
                    {TEN_MUC[s.muc] ?? s.muc}
                  </Link>
                  . Ở đây chỉ là chữ của khung section.
                </p>
              </td>
            </tr>
          ) : null}
          {hien.map((o, i) => {
            const phan = nhieuPhan && (i === 0 || hien[i - 1]?.tep !== o.tep) ? tenPhan(o.tep, s.id) : null;
            return [
              phan ? (
                <tr key={`p-${o.id}`}>
                  <td colSpan={4} className="px-5 pt-3 pb-1 text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase">
                    {phan}
                  </td>
                </tr>
              ) : null,
              <DongChu key={`${o.id}:${o.banNhap ?? o.giaTri}`} o={o} stt={i + 1} />,
            ];
          })}
          {s.o.length > hien.length ? (
            <tr>
              <td colSpan={4} className="px-5 py-2">
                <button type="button" onClick={() => datHetCa(true)} className="h-9 w-full rounded-lg border border-dashed border-line text-sm text-ink-2 transition hover:bg-soft">
                  Hiện thêm {s.o.length - hien.length} ô chữ
                </button>
              </td>
            </tr>
          ) : null}
          {s.ds ? (
            <tr>
              <td colSpan={4} className="px-5 pt-2 pb-4">
                <SuaDanhSach key={JSON.stringify(s.ds.banNhap ?? s.ds.giaTri)} ds={s.ds} />
              </td>
            </tr>
          ) : null}
        </>
      ) : null}
    </tbody>
  );
}
