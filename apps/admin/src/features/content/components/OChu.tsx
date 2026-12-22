"use client";

import { useRef, useState, useTransition } from "react";
import { loiChuWeb } from "@kiosk-ai/shared/utils";
import { hoanTacChu, luuChu } from "@/features/content/actions";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { coDinhDang, SoiChu } from "@/components/common/SoiChu";
import { CanhBaoRoi } from "@/components/common/CanhBaoRoi";
import { useGhiChuaLuu } from "@/components/common/chua-luu";
import { NhanLuu } from "@/components/common/ThanhLuu";
import type { KetQua } from "@/lib/kieu";
import { DUOI_TIEU_DE, kiemSeo, type KetQuaSeo } from "@/features/content/kiem-seo";

export interface DuLieuOChu {
  id: string;
  /** Nhãn theo chỗ hiện trên web. */
  nhan: string;
  /** Nhãn của bản kê từ code (để nhận ra ô SEO). */
  nhanKe: string;
  goc: string;
  giaTri: string;
  banNhap: string | null;
}

/** Nhãn xanh (đạt) hoặc đỏ (chưa đạt) kèm số ký tự, đổi ngay khi gõ. */
function NhanSeo({ k }: { k: KetQuaSeo }) {
  return (
    <span className="block">
      <span className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-semibold tabular-nums ${k.dat ? "bg-ok-nhat text-ok" : "bg-loi-nhat text-loi"}`}>
        <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
          <path d={k.dat ? "m3.5 8.5 3 3 6-7" : "m4 4 8 8m0-8-8 8"} />
        </svg>
        {k.so} ký tự
        <span className="sr-only">{k.dat ? ", đạt" : ", chưa đạt"}</span>
      </span>
      {k.nhac ? <span className="mt-1 block text-[0.6875rem] whitespace-normal text-loi">{k.nhac}</span> : null}
    </span>
  );
}

/** Ô nhập trong bảng: luôn có viền và bút ở góc để biết là sửa được; rê chuột viền đậm lên, bấm vào thì nổi. */
const O_BANG =
  "block w-full resize-y rounded-lg border border-line bg-the py-1.5 pr-9 pl-2.5 text-sm leading-relaxed text-ink transition placeholder:text-ink-3 hover:border-brand-vien focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

/**
 * Một dòng ô chữ trong bảng của mục Trang: STT, vị trí, chữ (sửa tại chỗ), trạng thái.
 * Sửa xong rời ô là tự lưu nháp. Dòng ở bản nháp có nền tím nhạt, ghi bản đang chạy, có nút hoàn tác.
 * `an`: không hiện (đang lọc) nhưng vẫn giữ ô để không mất chữ đang gõ.
 */
export function DongChu({ o, stt, an = false }: { o: DuLieuOChu; stt: number; an?: boolean }) {
  const dangHien = o.banNhap ?? o.giaTri;
  const [gt, datGt] = useState(dangHien);
  const [loiMay, datLoiMay] = useState<string | null>(null);
  const [dang, batDau] = useTransition();
  const loi = loiChuWeb(o.goc, gt) ?? loiMay;
  const daSua = o.banNhap !== null;
  const dai = gt.length > 55 || gt.includes("\n");
  const nhan = o.nhan;
  const seo = kiemSeo(o.nhanKe, o.goc, gt);
  const chuaLuu = gt !== dangHien;

  // Rời ô và bấm nút ở đầu trang xảy ra gần như cùng lúc: lần gọi sau dùng chung lượt lưu đang chạy.
  const dangChay = useRef<Promise<KetQua> | null>(null);
  const luu = (): Promise<KetQua> => {
    if (dangChay.current) return dangChay.current;
    if (!chuaLuu) return Promise.resolve({ ok: true });
    const sai = loiChuWeb(o.goc, gt);
    if (sai) return Promise.resolve({ ok: false, loi: `${nhan}: ${sai}` });
    const p = new Promise<KetQua>((xong) =>
      batDau(async () => {
        const kq = await luuChu(o.id, gt);
        datLoiMay(kq.ok ? null : kq.loi);
        dangChay.current = null;
        xong(kq);
      }),
    );
    dangChay.current = p;
    return p;
  };
  useGhiChuaLuu(`chu-${o.id}`, chuaLuu, luu);
  const hoanTac = () =>
    batDau(async () => {
      await hoanTacChu(o.id);
      datGt(o.giaTri);
      datLoiMay(null);
    });
  const goiY = [/\*\*/.test(o.goc) && "** tô màu", /\{…\}/.test(o.goc) && "{…} số liệu tự điền", /\[\[/.test(o.goc) && "[[ ]] chờ chốt"].filter(Boolean).join(" · ");
  const thuocTinh = {
    id: `o-${o.id}`,
    value: gt,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => datGt(e.target.value),
    onBlur: () => void luu(),
    "aria-invalid": loi ? true : undefined,
    className: `${O_BANG} ${loi ? "border-loi" : ""}`,
  };

  return (
    <tr hidden={an} className={`flex flex-wrap items-center border-b sm:table-row border-line-nhat align-top last:border-0 ${daSua ? "bg-brand-nhat/40" : "hover:bg-soft/50"}`}>
      <td className="hidden py-3 pl-5 text-xs text-ink-3 tabular-nums sm:table-cell">{stt}</td>
      <td className="hidden px-4 py-3 sm:table-cell">
        <label htmlFor={`o-${o.id}`} className="block text-[0.8125rem] font-medium text-ink-2">
          {nhan}
        </label>
        {seo?.coDuoi ? <span className="mt-0.5 block text-[0.6875rem] text-ink-3">Đếm cả “{DUOI_TIEU_DE.trim()}” web tự thêm</span> : null}
        {goiY ? <span className="mt-0.5 block text-[0.6875rem] text-ink-3">{goiY}</span> : null}
      </td>
      <td className="min-w-0 basis-full px-3 py-1.5 sm:table-cell">
        <label htmlFor={`o-${o.id}`} className="block px-2.5 pt-1.5 text-xs font-medium text-ink-3 sm:hidden">
          {nhan}
        </label>
        <span className="group relative block">
          {dai ? <textarea rows={1} {...thuocTinh} className={`${thuocTinh.className} max-h-60 [field-sizing:content]`} /> : <input {...thuocTinh} />}
          <BieuTuong ten="pen" className="pointer-events-none absolute top-2.5 right-3 h-3.5 w-3.5 text-ink-3 transition group-focus-within:opacity-0 group-hover:text-brand-chu" />
        </span>
        {chuaLuu ? <CanhBaoRoi khi={!dang} /> : null}
        {coDinhDang(gt) ? (
          <p className="px-2.5 pt-0.5 pb-1 text-xs text-ink-3">
            Trên web: <span className="text-ink-2"><SoiChu chu={gt} /></span>
          </p>
        ) : null}
        {loi ? <p className="px-2.5 pb-1 text-xs text-loi">{loi}</p> : null}
        {daSua ? (
          <p className="px-2.5 pb-1 text-xs text-ink-3">
            Web đang chạy: <span className="text-ink-2">“{o.giaTri.length > 120 ? `${o.giaTri.slice(0, 120)}…` : o.giaTri}”</span>
          </p>
        ) : null}
      </td>
      <td className="flex w-full flex-wrap items-center gap-2 px-5 pb-3 empty:hidden sm:table-cell sm:w-auto sm:space-y-1.5 sm:py-3 sm:pr-5 sm:pl-2 sm:text-right sm:whitespace-nowrap">
        {seo ? <NhanSeo k={seo} /> : null}
        {dang ? (
          <span className="text-xs text-ink-3">Đang lưu…</span>
        ) : chuaLuu ? (
          <NhanLuu tt="chua-luu" />
        ) : daSua ? (
          <span className="inline-flex items-center gap-1">
            <NhanLuu tt="nhap" />
            <button type="button" onClick={hoanTac} title="Hoàn tác về chữ đang chạy" aria-label={`Hoàn tác: ${nhan}`} className="grid h-7 w-7 place-items-center rounded-lg text-ink-3 transition hover:bg-the hover:text-ink">
              <BieuTuong ten="hoan-tac" className="h-4 w-4" />
            </button>
          </span>
        ) : null}
      </td>
    </tr>
  );
}

/** Khung bảng chữ: mobile xếp dọc từng ô (không kéo ngang), desktop là bảng cột cố định. */
export const BANG_CHU = "block w-full text-sm sm:table sm:table-fixed";
export const NHOM_CHU = "block sm:table-row-group";
export const DONG_CHU = "block sm:table-row";
export const O_CHU = "block sm:table-cell";

/** Đầu cột của bảng chữ (dùng chung cho trang và kết quả tìm). Bảng dùng table-fixed + colgroup để bảng con không kéo giãn bảng ngoài. */
export function DauBangChu() {
  const th = "py-2.5 text-left text-[0.6875rem] font-semibold tracking-wide whitespace-nowrap text-ink-3 uppercase";
  return (
    <>
    <colgroup className="hidden sm:table-column-group">
      <col className="sm:w-14" />
      <col className="sm:w-60" />
      <col />
      <col className="sm:w-40" />
    </colgroup>
    <thead className="hidden sm:table-header-group">
      <tr className="border-b border-line">
        <th scope="col" className={`${th} pl-5`}>
          STT
        </th>
        <th scope="col" className={`${th} px-4`}>
          Vị trí
        </th>
        <th scope="col" className={`${th} px-5`}>
          Nội dung trên web <span className="font-normal tracking-normal normal-case">(bấm vào ô để sửa, rời ô là tự lưu nháp)</span>
        </th>
        <th scope="col" className={`${th} pr-5 text-right`}>
          Trạng thái
        </th>
      </tr>
    </thead>
    </>
  );
}
