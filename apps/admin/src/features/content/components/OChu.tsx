"use client";

import { useState, useTransition } from "react";
import { loiChuWeb } from "@kiosk-ai/shared/utils";
import { hoanTacChu, luuChu } from "@/features/content/actions";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { coDinhDang, SoiChu } from "@/components/common/SoiChu";
import { NHAN_VANG } from "@/components/common/ui";
import { DUOI_TIEU_DE, kiemSeo, type KetQuaSeo } from "@/features/content/kiem-seo";

export interface DuLieuOChu {
  id: string;
  nhan: string;
  goc: string;
  giaTri: string;
  banNhap: string | null;
}

/** Nhãn cho chữ trong dữ liệu trợ lý AI (nhãn gốc là đường dẫn trong dữ liệu, ví dụ "form.nhanTen", "loiChao[0]"). */
const NHAN_TRO_LY: Record<string, string> = {
  chuyenVien: "Trợ lý: chuyên viên",
  form: "Trợ lý: form để lại số",
  giaoDien: "Trợ lý: giao diện",
  goiY: "Trợ lý: câu gợi ý",
  loiChao: "Trợ lý: lời chào",
  nhuCauTheoChuDe: "Trợ lý: nhu cầu theo chủ đề",
  nhuCauMacDinh: "Trợ lý: nhu cầu mặc định",
  traLoi: "Trợ lý: câu trả lời",
  tuKhoa: "Trợ lý: từ khoá nhận biết",
};

/**
 * Nhãn đọc được: bỏ tên biến trong ngoặc mà script kê chữ thêm vào ("Chữ (oTim)" thành "Chữ");
 * nhãn là đường dẫn trong dữ liệu trợ lý thì đổi theo nhóm (đường dẫn gốc vẫn xem được khi rê chuột).
 */
export const nhanDep = (nhan: string) => {
  const dau = /^([a-z][A-Za-z]*)(?:[.[]|$)/.exec(nhan)?.[1];
  if (dau && NHAN_TRO_LY[dau]) return NHAN_TRO_LY[dau];
  return nhan.replace(/\s*\([A-Za-z]\w*\)$/, "");
};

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

/** Ô nhập trong bảng: không viền như ô bảng tính, rê chuột hiện viền, bấm vào thì nổi lên. */
const O_BANG =
  "block w-full resize-y rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-sm leading-relaxed text-ink transition placeholder:text-ink-3 hover:border-line hover:bg-the focus:border-brand focus:bg-the focus:ring-2 focus:ring-brand/30 focus:outline-none";

/**
 * Một dòng ô chữ trong bảng Trang web: STT, vị trí, chữ (sửa tại chỗ), trạng thái.
 * Sửa xong rời ô là lưu nháp. Dòng đã sửa nền vàng nhạt, ghi bản đang chạy, có nút hoàn tác.
 */
export function DongChu({ o, stt }: { o: DuLieuOChu; stt: number }) {
  const dangHien = o.banNhap ?? o.giaTri;
  const [gt, datGt] = useState(dangHien);
  const [loiMay, datLoiMay] = useState<string | null>(null);
  const [dang, batDau] = useTransition();
  const loi = loiChuWeb(o.goc, gt) ?? loiMay;
  const daSua = o.banNhap !== null;
  const dai = gt.length > 55 || gt.includes("\n");
  const nhan = nhanDep(o.nhan);
  const seo = kiemSeo(o.nhan, o.goc, gt);

  const luu = () => {
    if (gt === dangHien || loiChuWeb(o.goc, gt)) return;
    batDau(async () => {
      const kq = await luuChu(o.id, gt);
      datLoiMay(kq.ok ? null : kq.loi);
    });
  };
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
    onBlur: luu,
    "aria-invalid": loi ? true : undefined,
    className: `${O_BANG} ${loi ? "border-loi" : ""}`,
  };

  return (
    <tr title={o.nhan !== nhan ? o.nhan : undefined} className={`border-b border-line-nhat align-top last:border-0 ${daSua ? "bg-warn-nhat/60" : "hover:bg-soft/50"}`}>
      <td className="hidden py-3 pl-5 text-xs text-ink-3 tabular-nums sm:table-cell">{stt}</td>
      <td className="hidden px-4 py-3 sm:table-cell">
        <label htmlFor={`o-${o.id}`} className="block text-[0.8125rem] font-medium text-ink-2">
          {nhan}
        </label>
        {seo?.coDuoi ? <span className="mt-0.5 block text-[0.6875rem] text-ink-3">Đếm cả “{DUOI_TIEU_DE.trim()}” web tự thêm</span> : null}
        {goiY ? <span className="mt-0.5 block text-[0.6875rem] text-ink-3">{goiY}</span> : null}
      </td>
      <td className="px-3 py-1.5">
        <label htmlFor={`o-${o.id}`} className="block px-2.5 pt-1.5 text-xs font-medium text-ink-3 sm:hidden">
          {nhan}
        </label>
        {dai ? <textarea rows={1} {...thuocTinh} className={`${thuocTinh.className} max-h-60 [field-sizing:content]`} /> : <input {...thuocTinh} />}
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
      <td className="space-y-1.5 py-3 pr-5 pl-2 text-right whitespace-nowrap">
        {seo ? <NhanSeo k={seo} /> : null}
        {dang ? (
          <span className="text-xs text-ink-3">Đang lưu…</span>
        ) : daSua ? (
          <span className="inline-flex items-center gap-1">
            <span className={NHAN_VANG}>Chưa xuất bản</span>
            <button type="button" onClick={hoanTac} title="Hoàn tác về chữ đang chạy" aria-label={`Hoàn tác: ${nhan}`} className="grid h-7 w-7 place-items-center rounded-lg text-ink-3 transition hover:bg-the hover:text-ink">
              <BieuTuong ten="hoan-tac" className="h-4 w-4" />
            </button>
          </span>
        ) : null}
      </td>
    </tr>
  );
}

/** Đầu cột của bảng chữ (dùng chung cho trang và kết quả tìm). Bảng dùng table-fixed + colgroup để bảng con không kéo giãn bảng ngoài. */
export function DauBangChu() {
  const th = "py-2.5 text-left text-[0.6875rem] font-semibold tracking-wide whitespace-nowrap text-ink-3 uppercase";
  return (
    <>
    <colgroup>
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
          Nội dung trên web <span className="font-normal tracking-normal normal-case">(bấm vào để sửa, rời ô là lưu nháp)</span>
        </th>
        <th scope="col" className={`${th} pr-5 text-right`}>
          Trạng thái
        </th>
      </tr>
    </thead>
    </>
  );
}
