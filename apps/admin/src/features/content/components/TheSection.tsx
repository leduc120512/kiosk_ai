"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { tenPhan, TEN_MUC } from "@/features/content/ten-phan";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NHAN_TIM, NUT_CONG_CU_NHO } from "@/components/common/ui";
import { BANG_CHU, DauBangChu, DONG_CHU, DongChu, NHOM_CHU, O_CHU, type DuLieuOChu } from "./OChu";
import { SuaDanhSach, type DuLieuDanhSach } from "./SuaDanhSach";

export interface DuLieuSection {
  id: string;
  ten: string;
  mo: string;
  muc?: string;
  o: (DuLieuOChu & { tep: string })[];
  ds?: DuLieuDanhSach;
  /** Link mở web đúng phần này; null khi phần chỉ hiện lúc bấm mở, lúc có lỗi. */
  xem: string | null;
}

const TOI_DA = 40;

const demSua = (s: DuLieuSection) => s.o.filter((o) => o.banNhap !== null).length + (s.ds?.banNhap ? 1 : 0);

/** Mở sẵn: phần có chỗ sửa; chưa sửa gì thì phần đầu (và phần ngay sau nếu đầu là SEO). Mở hết thì trang dài hàng nghìn dòng. */
function moSan(ds: DuLieuSection[]): Set<string> {
  const sua = ds.filter(demSua);
  return new Set((sua.length ? sua : ds.slice(0, ds[0]?.id === "seo" ? 2 : 1)).map((s) => s.id));
}

/**
 * Chữ của một trang: đầu bảng có lọc "Đã sửa, chưa xuất bản", mở, thu mọi phần, hàng nhảy tới phần;
 * dưới là bảng, mỗi phần một nhóm dòng thu gọn được. `locDau`: bộ lọc theo địa chỉ (?loc=da-sua).
 */
export function BangTheoPhan({ ds, locDau }: { ds: DuLieuSection[]; locDau: boolean }) {
  const [mo, datMo] = useState(() => moSan(ds));
  const [loc, datLoc] = useState(locDau);
  const soSua = ds.reduce((t, s) => t + demSua(s), 0);
  const hien = loc ? ds.filter(demSua) : ds;
  const moHet = ds.every((s) => mo.has(s.id));

  const toiPhan = useCallback((id: string) => {
    datMo((c) => new Set(c).add(id));
    // Chờ phần mở ra rồi mới cuộn cho đúng chỗ.
    requestAnimationFrame(() => document.getElementById(`sec-${id}`)?.scrollIntoView({ block: "start" }));
  }, []);
  // Vào từ link có #sec-<phần> (Bảng tin, kết quả tìm).
  useEffect(() => {
    const theoDiaChi = () => {
      const id = decodeURIComponent(window.location.hash).replace(/^#sec-/, "");
      if (window.location.hash.startsWith("#sec-") && id) toiPhan(id);
    };
    theoDiaChi();
    window.addEventListener("hashchange", theoDiaChi);
    return () => window.removeEventListener("hashchange", theoDiaChi);
  }, [toiPhan]);
  const doiLoc = (v: boolean) => {
    datLoc(v);
    window.history.replaceState(null, "", `${window.location.pathname}${v ? "?loc=da-sua" : ""}`);
  };
  const VIEN = "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition";

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
        <div role="group" aria-label="Lọc ô chữ" className="flex gap-1.5">
          {[false, true].map((v) => (
            <button key={String(v)} type="button" aria-pressed={loc === v} onClick={() => doiLoc(v)} className={`${VIEN} ${loc === v ? "border-brand-vien bg-brand-nhat text-brand-chu" : "border-line bg-the text-ink hover:bg-soft"}`}>
              {v ? "Đã sửa, chưa xuất bản" : "Tất cả"}
              {v ? <span className="tabular-nums opacity-70">{soSua}</span> : null}
            </button>
          ))}
        </div>
        {loc ? null : (
          <button type="button" className={`${NUT_CONG_CU_NHO} ml-auto`} onClick={() => datMo(moHet ? new Set() : new Set(ds.map((s) => s.id)))}>
            {moHet ? "Thu gọn tất cả" : "Mở tất cả"}
          </button>
        )}
        {loc ? null : (
          <nav aria-label="Nhảy tới phần" className="cuon-manh flex basis-full gap-1.5 overflow-x-auto sm:flex-wrap">
            {ds.map((s, i) => (
              <a
                key={s.id}
                href={`#sec-${s.id}`}
                onClick={() => toiPhan(s.id)}
                className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-the px-2.5 text-xs text-ink-2 transition hover:border-brand-vien hover:text-brand-chu"
              >
                <b className="text-ink-3 tabular-nums">{i + 1}</b>
                {s.ten}
              </a>
            ))}
          </nav>
        )}
      </div>
      {loc && !hien.length ? <p className="px-5 py-14 text-center text-sm text-ink-3">Trang này không có chỗ nào đang chờ xuất bản. Trang có chỗ sửa mang số ở danh sách trang.</p> : null}
      <table className={BANG_CHU} hidden={!hien.length}>
        <DauBangChu />
        {ds.map((s, i) => (
          <NhomSection
            key={s.id}
            s={s}
            so={i + 1}
            mo={loc || mo.has(s.id)}
            loc={loc}
            doiMo={() =>
              datMo((c) => {
                const m = new Set(c);
                if (!m.delete(s.id)) m.add(s.id);
                return m;
              })
            }
          />
        ))}
      </table>
    </>
  );
}

/**
 * Một phần của trang: dòng đầu nhóm bấm để mở, thu gọn, bên phải có link mở web đúng phần này; rồi tới các ô chữ,
 * chia nhỏ theo khối (banner, form...) nếu có nhiều khối, danh sách lặp ở cuối.
 * Phần đã mở một lần thì khi thu gọn chỉ ẩn đi, không gỡ ra, để không mất chỗ đang gõ.
 */
function NhomSection({ s, so, mo, loc, doiMo }: { s: DuLieuSection; so: number; mo: boolean; loc: boolean; doiMo: () => void }) {
  const [hetCa, datHetCa] = useState(false);
  const [daMo, datDaMo] = useState(mo);
  if (mo && !daMo) datDaMo(true);
  const soSua = demSua(s);
  const hien = hetCa || loc ? s.o : s.o.slice(0, TOI_DA);
  const nhieuPhan = !loc && new Set(s.o.map((o) => o.tep)).size > 1;
  const an = loc && !soSua;

  return (
    <>
    <tbody id={`sec-${s.id}`} hidden={an} className={`${NHOM_CHU} scroll-mt-20`}>
      <tr className={`${DONG_CHU} border-y border-line bg-soft/70`}>
        <td colSpan={4} className={`${O_CHU} p-0`}>
          <div className="flex items-stretch">
            <button type="button" aria-expanded={mo} disabled={loc} onClick={doiMo} className={`flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-5 text-left transition enabled:hover:bg-soft ${s.xem ? "pr-2" : "pr-5"}`}>
              <BieuTuong ten="down" className={`h-3.5 w-3.5 shrink-0 text-ink-2 transition-transform ${mo ? "" : "-rotate-90"}`} />
              <span className="grid h-6 min-w-6 place-items-center rounded-md bg-brand-nhat px-1 text-xs font-bold text-brand-chu tabular-nums">{so}</span>
              <span className="min-w-0 flex-1">
                <span className="font-semibold text-ink">{s.ten}</span>
                <span className="ml-2 hidden text-xs text-ink-3 sm:inline">{s.mo}</span>
              </span>
              {soSua ? <span className={`${NHAN_TIM} whitespace-nowrap`}>{soSua} chỗ sửa</span> : null}
              <span className="shrink-0 text-xs text-ink-3 tabular-nums">
                {s.o.length} ô chữ{s.ds ? ` · ${(s.ds.banNhap ?? s.ds.giaTri).length} mục` : ""}
              </span>
            </button>
            {s.xem ? (
              <a
                href={s.xem}
                target="_blank"
                rel="noopener"
                title={`Mở phần “${s.ten}” trên web (bản đang chạy, chưa gồm chỗ sửa ở bản nháp)`}
                aria-label={`Xem phần ${s.ten} trên web`}
                className="flex shrink-0 items-center gap-1.5 px-4 text-xs font-medium text-brand-chu transition hover:bg-soft"
              >
                <BieuTuong ten="mo-ngoai" className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Xem trên web</span>
              </a>
            ) : null}
          </div>
        </td>
      </tr>
    </tbody>
    <tbody hidden={an || !mo} className={NHOM_CHU}>
      {daMo ? (
        <>
          {s.muc && !loc ? (
            <tr className={DONG_CHU}>
              <td colSpan={4} className="block sm:table-cell px-5 pt-3 pb-1">
                <p className="rounded-lg bg-brand-nhat px-3 py-2 text-xs text-brand-chu">
                  Nội dung từng mục sửa ở{" "}
                  <Link href={`/${s.muc}`} className="font-semibold underline">
                    {TEN_MUC[s.muc] ?? s.muc}
                  </Link>
                  . Ở đây chỉ là chữ của khung ngoài.
                </p>
              </td>
            </tr>
          ) : null}
          {hien.map((o, i) => {
            const phan = nhieuPhan && (i === 0 || hien[i - 1]?.tep !== o.tep) ? tenPhan(o.tep, s.id) : null;
            return [
              phan ? (
                <tr key={`p-${o.id}`} className={DONG_CHU}>
                  <td colSpan={4} className="block sm:table-cell px-5 pt-3 pb-1 text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase">
                    {phan}
                  </td>
                </tr>
              ) : null,
              <DongChu key={`${o.id}:${o.banNhap ?? o.giaTri}`} o={o} stt={i + 1} an={loc && o.banNhap === null} />,
            ];
          })}
          {s.o.length > hien.length ? (
            <tr className={DONG_CHU}>
              <td colSpan={4} className="block sm:table-cell px-5 py-2">
                <button type="button" onClick={() => datHetCa(true)} className="h-9 w-full rounded-lg border border-dashed border-line text-sm text-ink-2 transition hover:bg-soft">
                  Hiện thêm {s.o.length - hien.length} ô chữ
                </button>
              </td>
            </tr>
          ) : null}
          {s.ds ? (
            <tr hidden={loc && !s.ds.banNhap} className={DONG_CHU}>
              <td colSpan={4} className="block sm:table-cell px-5 pt-2 pb-4">
                <SuaDanhSach key={JSON.stringify(s.ds.banNhap ?? s.ds.giaTri)} ds={s.ds} />
              </td>
            </tr>
          ) : null}
        </>
      ) : null}
    </tbody>
    </>
  );
}
