"use client";

import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { loiChuWeb, tachKhop } from "@kiosk-ai/shared/utils";
import { hoanTacChu, luuChu } from "@/features/content/actions";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { coDinhDang, SoiChu } from "@/components/common/SoiChu";
import { CanhBaoRoi } from "@/components/common/CanhBaoRoi";
import { useGhiChuaLuu, useGhiLoi } from "@/components/common/chua-luu";
import { NhanLuu } from "@/components/common/ThanhLuu";
import { NUT_CONG_CU_NHO } from "@/components/common/ui";
import { ghiGoDo, xoaGoDo } from "@/features/content/go-do";
import { baoVaoO, useBaoChu } from "@/features/content/kho-sua";
import { goiAnToan } from "@/lib/goi-an-toan";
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
    <span className="flex shrink-0 items-center gap-2">
      {k.nhac ? <span className="text-[0.6875rem] text-loi">{k.nhac}</span> : null}
      <span className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-semibold tabular-nums ${k.dat ? "bg-ok-nhat text-ok" : "bg-loi-nhat text-loi"}`}>
        <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
          <path d={k.dat ? "m3.5 8.5 3 3 6-7" : "m4 4 8 8m0-8-8 8"} />
        </svg>
        {k.so} ký tự
        <span className="sr-only">{k.dat ? ", đạt" : ", chưa đạt"}</span>
      </span>
    </span>
  );
}

/** Ô nhập: luôn có viền và bút ở góc để biết là sửa được; rê chuột viền đậm lên, bấm vào thì nổi. */
const O_NHAP_CHU =
  "block max-h-60 w-full resize-none rounded-lg border border-line bg-the py-2 pr-9 pl-3 text-sm leading-relaxed text-ink transition placeholder:text-ink-3 hover:border-brand-vien focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

/** Chữ có tô sáng từ khoá. `gon`: chữ dài thì chỉ lấy quanh chỗ khớp đầu tiên; không khớp thì không hiện gì. */
function ToKhop({ chu, tim, gon = false }: { chu: string; tim: string; gon?: boolean }) {
  const doan = tachKhop(chu, tim);
  const dau = doan.findIndex((d) => d.khop);
  if (gon && dau < 0) return null;
  return (
    <>
      {doan.map((d, i) => {
        if (d.khop)
          return (
            <mark key={i} className="rounded bg-warn-vien/60 px-0.5 font-semibold text-ink">
              {d.chu}
            </mark>
          );
        if (gon && i === dau - 1 && d.chu.length > 60) return <Fragment key={i}>…{d.chu.slice(-60)}</Fragment>;
        if (gon && i === doan.length - 1 && d.chu.length > 100) return <Fragment key={i}>{d.chu.slice(0, 100)}…</Fragment>;
        return <Fragment key={i}>{d.chu}</Fragment>;
      })}
    </>
  );
}

/** Enter ở ô không có xuống dòng: sang ô kế tiếp đang hiện (rời ô là ô cũ tự lưu nháp). */
function sangOSau(o: HTMLElement) {
  const ds = [...document.querySelectorAll<HTMLElement>("[data-o-chu]")].filter((x) => x.getClientRects().length > 0);
  const sau = ds[ds.indexOf(o) + 1];
  if (sau) sau.focus();
  else o.blur();
}

/**
 * Một ô chữ của mục Trang: nhãn ở trên, ô sửa ngay dưới, trạng thái bên phải nhãn. Sửa xong rời ô là tự lưu nháp; chữ chưa lưu
 * có bản sao trên máy phòng khi đóng nhầm tab. Ô ở bản nháp có vạch tím, ghi bản đang chạy, có nút hoàn tác.
 * `an`: không hiện (đang lọc) nhưng vẫn giữ ô để không mất chữ đang gõ.
 */
export function DongChu({ o, an = false, tim }: { o: DuLieuOChu; an?: boolean; /** Đang ở kết quả tìm: tô sáng chỗ khớp từ này. */ tim?: string }) {
  const dangHien = o.banNhap ?? o.giaTri;
  const [gt, datGt] = useState(dangHien);
  const [nen, datNen] = useState(dangHien);
  const [loiMay, datLoiMay] = useState<string | null>(null);
  /** Ô vừa được sửa ở nơi khác: ngừng tự lưu, chờ người dùng chọn giữ chữ nào. */
  const [trung, datTrung] = useState(false);
  const [dang, batDau] = useTransition();
  // Máy chủ trả chữ mới (vừa lưu, hoàn tác, người khác sửa): ô đang yên thì theo, ô đang gõ tiếp thì giữ chữ đang gõ.
  if (nen !== dangHien) {
    datNen(dangHien);
    if (gt === nen) datGt(dangHien);
  }
  const loi = loiChuWeb(o.goc, gt, { nhan: o.nhanKe, dangChay: o.giaTri }) ?? loiMay;
  const daSua = o.banNhap !== null;
  const nhieuDong = o.goc.includes("\n") || dangHien.includes("\n");
  const seo = kiemSeo(o.nhanKe, o.goc, gt);
  const chuaLuu = gt !== dangHien;

  const moiNhat = useRef(gt);
  // Chữ lúc bắt đầu sửa: gửi kèm khi lưu để backend biết ô có bị sửa ở nơi khác trong lúc đang gõ không.
  const luc = useRef(dangHien);
  useEffect(() => {
    moiNhat.current = gt;
    if (!chuaLuu) luc.current = dangHien;
  });
  if (trung && !chuaLuu) datTrung(false);
  // Rời ô, Ctrl+S và nút ở đầu trang có thể tới cùng lúc: dùng chung một lượt lưu, gõ thêm trong lúc lưu thì lưu tiếp.
  const dangChay = useRef<Promise<KetQua> | null>(null);
  const luu = (daChon = false): Promise<KetQua> => {
    if (dangChay.current) return dangChay.current;
    if (trung && !daChon) return Promise.resolve({ ok: false, loi: `${o.nhan}: vừa được sửa ở nơi khác, chọn giữ chữ nào rồi lưu.` });
    if (moiNhat.current === dangHien) return Promise.resolve({ ok: true });
    const p = new Promise<KetQua>((xong) =>
      batDau(async () => {
        let kq: KetQua = { ok: true };
        let daGui = dangHien;
        while (kq.ok && moiNhat.current !== daGui) {
          const chu = moiNhat.current;
          const sai = loiChuWeb(o.goc, chu, { nhan: o.nhanKe, dangChay: o.giaTri });
          if (sai) kq = { ok: false, loi: `${o.nhan}: ${sai}` };
          else {
            kq = await goiAnToan(() => luuChu(o.id, chu, luc.current));
            if (kq.ok) luc.current = chu;
            const biTrung = !kq.ok && !!kq.trung;
            datTrung(biTrung);
            datLoiMay(kq.ok || biTrung ? null : kq.loi);
          }
          daGui = chu;
        }
        dangChay.current = null;
        xong(kq);
      }),
    );
    dangChay.current = p;
    return p;
  };
  useGhiChuaLuu(`chu-${o.id}`, chuaLuu, () => luu());
  useGhiLoi(`chu-${o.id}`, !!loi || trung);
  useBaoChu(o.id, gt, chuaLuu);
  const daGhi = useRef(false);
  useEffect(() => {
    if (chuaLuu) ghiGoDo(o.id, gt, luc.current);
    else if (daGhi.current) xoaGoDo(o.id);
    daGhi.current = chuaLuu;
  }, [o.id, gt, chuaLuu]);

  const hoanTac = () =>
    batDau(async () => {
      const kq = await goiAnToan(() => hoanTacChu(o.id));
      if (kq.ok) datGt(o.giaTri);
      datLoiMay(kq.ok ? null : kq.loi);
    });
  const goiY = [seo?.coDuoi && `Đếm cả “${DUOI_TIEU_DE.trim()}” web tự thêm`, /\*\*/.test(o.goc) && "**chữ** là tô màu", /\{…\}/.test(o.goc) && "{…} là số liệu tự điền", /\[\[/.test(o.goc) && "[[chữ]] là chờ chốt"].filter(Boolean).join(" · ");

  return (
    <div hidden={an} className={`scroll-my-28 border-l-3 py-1.5 pr-5 pl-[1.0625rem] ${daSua || chuaLuu ? "border-brand bg-brand-nhat/40" : "border-transparent"}`}>
      <div className="mb-1 flex min-h-6 items-center gap-2">
        <label htmlFor={`o-${o.id}`} className="min-w-0 flex-1 text-[0.8125rem] font-medium text-ink-2">
          {tim ? <ToKhop chu={o.nhan} tim={tim} /> : o.nhan}
        </label>
        {seo ? <NhanSeo k={seo} /> : null}
        {dang ? (
          <span className="shrink-0 text-xs text-ink-3">Đang lưu…</span>
        ) : chuaLuu ? (
          <NhanLuu tt="chua-luu" />
        ) : daSua ? (
          <>
            <NhanLuu tt="nhap" />
            <button type="button" onClick={hoanTac} title="Hoàn tác về chữ đang chạy" aria-label={`Hoàn tác: ${o.nhan}`} className="-my-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-3 transition hover:bg-the hover:text-ink">
              <BieuTuong ten="hoan-tac" className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>
      <span className="group relative block">
        {/* Luôn là một loại ô tự giãn theo chữ: đổi giữa input và textarea lúc đang gõ thì con trỏ văng ra ngoài. */}
        <textarea
          id={`o-${o.id}`}
          rows={1}
          value={gt}
          data-o-chu=""
          onFocus={() => baoVaoO(o.id)}
          onChange={(e) => {
            datGt(nhieuDong ? e.target.value : e.target.value.replace(/\s*\n\s*/g, " "));
            datLoiMay(null);
          }}
          onBlur={() => void luu()}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || nhieuDong || e.nativeEvent.isComposing) return;
            e.preventDefault();
            sangOSau(e.currentTarget);
          }}
          aria-invalid={loi || trung ? true : undefined}
          aria-describedby={loi ? `loi-${o.id}` : undefined}
          className={`${O_NHAP_CHU} [field-sizing:content] ${loi ? "border-loi" : ""}`}
        />
        <BieuTuong ten="pen" className="pointer-events-none absolute top-3 right-3 h-3.5 w-3.5 text-ink-3 transition group-focus-within:opacity-0 group-hover:text-brand-chu" />
      </span>
      {chuaLuu ? <CanhBaoRoi khi={!dang} /> : null}
      {loi ? (
        <p id={`loi-${o.id}`} role="alert" className="pt-1 text-xs text-loi">
          {loi}
        </p>
      ) : null}
      {trung ? (
        <div role="alert" className="mt-1.5 rounded-lg bg-warn-nhat px-3 py-2 text-xs text-warn">
          <p>Ô này vừa được sửa ở nơi khác trong lúc bạn đang gõ, nên chưa lưu. Bản ở nơi khác:</p>
          <p className="mt-0.5 font-medium break-words">“{dangHien}”</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={NUT_CONG_CU_NHO} onClick={() => datGt(dangHien)}>
              Lấy bản đó
            </button>
            <button
              type="button"
              className={NUT_CONG_CU_NHO}
              onClick={() => {
                luc.current = dangHien;
                datTrung(false);
                void luu(true);
              }}
            >
              Giữ chữ của tôi
            </button>
          </div>
        </div>
      ) : null}
      {goiY ? <p className="pt-1 text-xs text-ink-3">{goiY}</p> : null}
      {/* Ô nhập không tô màu từng chữ được, nên chỗ khớp hiện ở dòng dưới. */}
      {tim ? (
        <p className="pt-1 text-xs text-ink-2">
          <ToKhop chu={gt} tim={tim} gon />
        </p>
      ) : null}
      {coDinhDang(gt) ? (
        <p className="pt-1 text-xs text-ink-3">
          Trên web: <span className="text-ink-2"><SoiChu chu={gt} /></span>
        </p>
      ) : null}
      {daSua ? (
        <p className="pt-1 text-xs text-ink-3">
          Web đang chạy: <span className="text-ink-2">“{o.giaTri.length > 120 ? `${o.giaTri.slice(0, 120)}…` : o.giaTri}”</span>
        </p>
      ) : null}
    </div>
  );
}
