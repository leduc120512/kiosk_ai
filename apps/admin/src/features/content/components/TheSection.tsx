"use client";

import Link from "@/components/common/Link";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { tenPhan, TEN_MUC } from "@/features/content/ten-phan";
import { baoVaoO, maDong, theoDoiO } from "@/features/content/kho-sua";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { manRong } from "@/components/layout/cot-mo";
import { raRem } from "@/lib/rem";
import { NHAN_TIM, NUT_CONG_CU_NHO } from "@/components/common/ui";
import type { ChoXem } from "./KhungXemTruoc";
import { NhacGoDo } from "./NhacGoDo";
import { DongChu, type DuLieuOChu } from "./OChu";
import { SuaDanhSach, type DuLieuDanhSach } from "./SuaDanhSach";

// Khung xem trước chỉ tải khi mở phần đầu tiên.
const KhungXemTruoc = lazy(() => import("./KhungXemTruoc").then((m) => ({ default: m.KhungXemTruoc })));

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

/** Mọi chỗ có chữ của trang, cho khung xem trước: từng ô chữ và từng ô của danh sách lặp. */
const choXem = (ds: DuLieuSection[]): ChoXem[] =>
  ds.flatMap((s) => [
    ...s.o.map((o) => ({ id: o.id, phan: s.id, cu: o.giaTri, nhap: o.banNhap ?? o.giaTri })),
    ...(s.ds?.giaTri ?? []).flatMap((r, i) => Object.entries(r).map(([k, cu]) => ({ id: maDong(s.ds?.id ?? "", i, k), phan: s.id, cu, nhap: s.ds?.banNhap?.[i]?.[k] ?? cu, rieng: true }))),
  ]);

/** Chỗ của phần theo link "xem": mã neo có sẵn; "" là đầu trang; null là chưa biết ("#:~:text=" là câu chữ, không phải mã). */
const neoCua = (xem: string | null) => {
  if (!xem) return null;
  const neo = xem.split("#")[1] ?? "";
  return neo.startsWith(":") ? null : neo;
};

/* ---------- Bật, tắt khung xem trước: nhớ trên máy này ---------- */

const KHOA_XEM = "kiosk-xem-truoc";
const ngheXem = new Set<() => void>();
const theoDoiXem = (f: () => void) => {
  ngheXem.add(f);
  return () => void ngheXem.delete(f);
};
const dangXem = () => localStorage.getItem(KHOA_XEM) !== "an";
const datXem = (v: boolean) => {
  localStorage.setItem(KHOA_XEM, v ? "hien" : "an");
  ngheXem.forEach((f) => f());
};

/** Ghi phần đang làm lên địa chỉ, để tải lại hay gửi link vẫn đúng chỗ. */
const ghiDiaChi = (id: string | null) =>
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${id ? `#sec-${id}` : ""}`);

/** Đo đầu trang dính ở trên (điện thoại xuống hai hàng) để đầu phần dính ngay dưới nó. */
function useCaoDauTrang(khung: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const dau = document.querySelector<HTMLElement>("#noi-dung-chinh > header");
    if (!dau) return;
    const ro = new ResizeObserver(() => khung.current?.style.setProperty("--cao-dau", raRem(dau.offsetHeight)));
    ro.observe(dau);
    return () => ro.disconnect();
  }, [khung]);
}

/**
 * Chữ của một trang. Mặc định mọi phần đóng, nhìn một lượt thấy trang có gì. Bấm phần nào thì mở phần đó, mở mấy phần cùng lúc
 * cũng được, chỉ đóng khi người dùng bấm đóng. Đầu phần dính ở trên khi cuộn, bên phải là khung xem trước theo phần vừa mở hoặc
 * đang sửa. Phần đó ghi trên địa chỉ (#sec-...) nên tải lại hay gửi link vẫn đúng chỗ. `locDau`: bộ lọc theo địa chỉ (?loc=da-sua).
 */
export function BangTheoPhan({ tieuDe, ds, url, locDau }: { tieuDe: React.ReactNode; ds: DuLieuSection[]; url: string | null; locDau: boolean }) {
  const vung = useRef<HTMLDivElement>(null);
  const [mo, datMo] = useState<ReadonlySet<string>>(new Set());
  const [loc, datLoc] = useState(locDau);
  /** Phần đang xem trước: phần vừa mở hoặc vừa sửa. */
  const [xemPhan, datXemPhan] = useState<string | null>(null);
  const [canToi, datCanToi] = useState<string | null>(null);
  const hienXem = useSyncExternalStore(theoDoiXem, dangXem, () => true);
  const [phuMan, datPhuMan] = useState(false);
  useCaoDauTrang(vung);

  const soSua = ds.reduce((t, s) => t + demSua(s), 0);
  const hien = loc ? ds.filter(demSua) : ds;
  const moHet = ds.length > 1 && ds.every((s) => mo.has(s.id));
  const cho = useMemo(() => choXem(ds), [ds]);
  const neo = useMemo(() => Object.fromEntries(ds.map((s) => [s.id, neoCua(s.xem)])), [ds]);
  const dangCo = useMemo(
    () => new Map([...ds.flatMap((s) => s.o.map((o) => [o.id, o.banNhap ?? o.giaTri] as const)), ...ds.flatMap((s) => (s.ds ? [[s.ds.id, JSON.stringify(s.ds.banNhap ?? s.ds.giaTri)] as const] : []))]),
    [ds],
  );
  const maDanhSach = useMemo(() => new Set(ds.flatMap((s) => (s.ds ? [s.ds.id] : []))), [ds]);

  /* Đóng phần lúc đầu phần đang dính ở trên: cuộn bù để dòng vừa bấm vẫn nằm dưới con trỏ. */
  const giu = useRef<{ id: string; tren: number } | null>(null);
  useLayoutEffect(() => {
    const g = giu.current;
    giu.current = null;
    const el = g ? document.getElementById(`sec-${g.id}`) : null;
    const cuon = document.getElementById("noi-dung-chinh");
    if (g && el && cuon) cuon.scrollTop += el.getBoundingClientRect().top - g.tren;
  }, [mo]);

  const doiMo = (id: string) => {
    const dau = document.getElementById(`dau-${id}`);
    if (dau) giu.current = { id, tren: dau.getBoundingClientRect().top };
    if (mo.has(id)) {
      const con = new Set(mo);
      con.delete(id);
      const conLai = [...con].at(-1) ?? null;
      datMo(con);
      ghiDiaChi(conLai);
      if (xemPhan === id) datXemPhan(conLai);
      return;
    }
    datMo(new Set(mo).add(id));
    datXemPhan(id);
    ghiDiaChi(id);
  };
  const toiPhan = useCallback((id: string) => {
    datMo((c) => (c.has(id) ? c : new Set(c).add(id)));
    datXemPhan(id);
    // Chờ phần mở ra rồi mới cuộn cho đúng chỗ.
    requestAnimationFrame(() => document.getElementById(`sec-${id}`)?.scrollIntoView({ block: "start" }));
  }, []);
  // Vào từ link có #sec-<phần> (Bảng tin, kết quả tìm, tải lại trang).
  useEffect(() => {
    const theoDiaChi = () => {
      const id = decodeURIComponent(window.location.hash).replace(/^#sec-/, "");
      if (window.location.hash.startsWith("#sec-") && document.getElementById(`sec-${id}`)) toiPhan(id);
    };
    theoDiaChi();
    window.addEventListener("hashchange", theoDiaChi);
    return () => window.removeEventListener("hashchange", theoDiaChi);
  }, [toiPhan]);
  // Vào thẳng bộ lọc: xem trước phần đầu tiên có chỗ sửa.
  useEffect(() => {
    if (locDau) datXemPhan(ds.find(demSua)?.id ?? null);
    // Chỉ lúc mở trang; sau đó đi theo chỗ người dùng bấm.
  }, []);
  // Đang mở nhiều phần: sửa ô ở phần nào thì khung xem trước theo phần đó.
  useEffect(() => {
    const phanCua = new Map(cho.map((c) => [c.id, c.phan]));
    return theoDoiO((id) => {
      const p = phanCua.get(id);
      if (!p) return;
      datXemPhan(p);
      if (!loc) ghiDiaChi(p);
    });
  }, [cho, loc]);

  // Bấm vào chữ trong khung xem trước: mở phần chứa nó rồi đưa con trỏ vào đúng ô.
  const chonTuKhung = useCallback(
    (id: string) => {
      const phan = cho.find((c) => c.id === id)?.phan;
      if (!phan) return;
      datPhuMan(false);
      datLoc(false);
      datMo((c) => (c.has(phan) ? c : new Set(c).add(phan)));
      datXemPhan(phan);
      datCanToi(id);
    },
    [cho],
  );
  useEffect(() => {
    if (!canToi) return;
    const o = document.getElementById(`o-${canToi}`);
    if (!o) return;
    o.scrollIntoView({ block: "center" });
    o.focus({ preventScroll: true });
    // Đang đứng sẵn ở ô đó thì trình duyệt không báo vào ô lần nữa.
    baoVaoO(canToi);
    datCanToi(null);
  }, [canToi, mo]);

  /** Nút "Xem trước" ở từng phần. Máy tính: chuyển khung bên phải sang phần đó; màn dưới 1024px: mở khung phủ màn. */
  const xemTruoc = (id: string) => {
    datXemPhan(id);
    if (!loc) ghiDiaChi(id);
    if (!manRong()) datPhuMan(true);
  };

  const doiLoc = (v: boolean) => {
    datLoc(v);
    if (v) datXemPhan(ds.find(demSua)?.id ?? null);
    else datXemPhan([...mo].at(-1) ?? null);
    window.history.replaceState(null, "", `${window.location.pathname}${v ? "?loc=da-sua" : ""}`);
  };
  const VIEN = "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition";
  const phan = ds.find((s) => s.id === xemPhan) ?? null;
  const coKhung = url !== null && phan !== null;
  const chia = coKhung && hienXem;
  const seo = ds.find((s) => s.id === "seo");
  const oSeo = (nhan: string) => cho.find((c) => c.id === seo?.o.find((o) => o.nhanKe === nhan)?.id);

  return (
    <div ref={vung} className="[--cao-dau:4rem]">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b border-line px-5 py-3.5">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">{tieuDe}</div>
        <div role="group" aria-label="Lọc ô chữ" className="flex gap-1.5">
          {[false, true].map((v) => (
            <button key={String(v)} type="button" aria-pressed={loc === v} onClick={() => doiLoc(v)} className={`${VIEN} ${loc === v ? "border-brand-vien bg-brand-nhat text-brand-chu" : "border-line bg-the text-ink hover:bg-soft"}`}>
              {v ? "Đã sửa, chưa xuất bản" : "Tất cả"}
              {v ? <span className="tabular-nums opacity-70">{soSua}</span> : null}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {coKhung && !hienXem ? (
            <button type="button" className={`${NUT_CONG_CU_NHO} hidden lg:inline-flex`} onClick={() => datXem(true)}>
              <BieuTuong ten="eye" className="h-3.5 w-3.5" />
              Hiện xem trước
            </button>
          ) : null}
          {loc ? null : (
            <button
              type="button"
              className={NUT_CONG_CU_NHO}
              onClick={() => {
                datMo(moHet ? new Set() : new Set(ds.map((s) => s.id)));
                datXemPhan(moHet ? null : (xemPhan ?? ds[0]?.id ?? null));
                ghiDiaChi(null);
              }}
            >
              {moHet ? "Thu gọn tất cả" : "Mở tất cả"}
            </button>
          )}
        </div>
      </div>
      <NhacGoDo dangCo={dangCo} danhSach={maDanhSach} />
      {loc && !hien.length ? <p className="px-5 py-14 text-center text-sm text-ink-3">Trang này không có chỗ nào đang chờ xuất bản. Trang có chỗ sửa mang số ở danh sách trang.</p> : null}
      <div className={chia ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" : ""}>
        <div className="min-w-0">
          {ds.map((s, i) => (
            <NhomSection key={s.id} s={s} so={i + 1} mo={loc || mo.has(s.id)} dangXem={chia && xemPhan === s.id} loc={loc} hep={chia} canToi={canToi} doiMo={() => doiMo(s.id)} xemTruoc={url ? () => xemTruoc(s.id) : undefined} />
          ))}
        </div>
        {coKhung ? (
          <div className={`${phuMan ? "fixed inset-0 z-50" : "hidden"} ${hienXem ? "lg:sticky lg:top-(--cao-dau) lg:z-auto lg:block lg:h-[calc(100dvh-var(--cao-dau))] lg:self-start lg:border-l lg:border-line" : "lg:hidden"}`}>
            <Suspense fallback={<p className="grid h-full animate-pulse place-items-center bg-the text-sm text-ink-3">Đang mở xem trước...</p>}>
              <KhungXemTruoc
                url={url}
                cho={cho}
                neo={neo}
                phan={phan}
                seo={{ tieuDe: oSeo("Tiêu đề trên Google"), moTa: oSeo("Mô tả trên Google") }}
                doiSoMuc={phan.ds?.banNhap ? phan.ds.banNhap.length !== phan.ds.giaTri.length : false}
                chon={chonTuKhung}
                dong={() => (phuMan ? datPhuMan(false) : datXem(false))}
              />
            </Suspense>
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface PropsNhom {
  s: DuLieuSection;
  so: number;
  mo: boolean;
  /** Khung xem trước đang ở phần này. */
  dangXem: boolean;
  loc: boolean;
  /** Đang chia đôi với khung xem trước. */
  hep: boolean;
  /** Ô cần đưa con trỏ tới (bấm từ khung xem trước). */
  canToi: string | null;
  doiMo: () => void;
  /** Đưa khung xem trước tới phần này. */
  xemTruoc?: () => void;
}

/**
 * Một phần của trang: dòng đầu bấm để mở, đóng, dính ở trên khi cuộn trong phần; rồi tới các ô chữ, chia nhỏ theo khối
 * (banner, form...) nếu có nhiều khối, danh sách lặp ở cuối.
 * Phần đã mở một lần thì khi đóng chỉ ẩn đi, không gỡ ra, để không mất chỗ đang gõ.
 */
function NhomSection({ s, so, mo, dangXem, loc, hep, canToi, doiMo, xemTruoc }: PropsNhom) {
  const [hetCa, datHetCa] = useState(false);
  const [daMo, datDaMo] = useState(mo);
  if (mo && !daMo) datDaMo(true);
  if (canToi && !hetCa && s.o.findIndex((o) => o.id === canToi) >= TOI_DA) datHetCa(true);
  const soSua = demSua(s);
  const hien = hetCa || loc ? s.o : s.o.slice(0, TOI_DA);
  const nhieuPhan = !loc && new Set(s.o.map((o) => o.tep)).size > 1;

  return (
    <section id={`sec-${s.id}`} hidden={loc && !soSua} aria-labelledby={`dau-${s.id}`} className="scroll-mt-(--cao-dau) border-b border-line last:border-b-0">
      <h3 className={`text-sm font-normal ${mo ? "sticky top-(--cao-dau) z-10 border-b border-line bg-soft" : "bg-the"}`}>
        <button
          id={`dau-${s.id}`}
          type="button"
          aria-expanded={mo}
          aria-controls={`than-${s.id}`}
          disabled={loc}
          onClick={doiMo}
          className={`flex w-full items-center gap-3 px-5 text-left transition enabled:hover:bg-soft focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none focus-visible:ring-inset ${mo ? "py-2.5" : "py-3.5"}`}
        >
          <span className={`grid h-6 min-w-6 shrink-0 place-items-center rounded-md px-1 text-xs font-bold tabular-nums ${dangXem ? "bg-brand text-tren-brand" : "bg-brand-nhat text-brand-chu"}`}>{so}</span>
          <span className="min-w-0 flex-1">
            <span className="font-semibold text-ink">{s.ten}</span>
            {hep ? null : <span className="mt-0.5 hidden text-xs text-ink-3 sm:block">{s.mo}</span>}
          </span>
          {soSua ? <span className={`${NHAN_TIM} whitespace-nowrap`}>{soSua} chỗ sửa</span> : null}
          <span className="shrink-0 text-xs text-ink-3 tabular-nums">
            {s.o.length} ô{s.ds ? ` · ${(s.ds.banNhap ?? s.ds.giaTri).length} mục` : ""}
          </span>
          <BieuTuong ten="down" className={`h-4 w-4 shrink-0 text-ink-3 transition-transform ${mo ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={`than-${s.id}`} hidden={!mo} className="pt-2 pb-4">
        {daMo ? (
          <>
            {hep || xemTruoc ? (
              <div className={`flex items-start gap-3 px-5 pt-1 pb-2 ${hep ? "" : "lg:hidden"}`}>
                <p className="min-w-0 flex-1 text-xs leading-relaxed text-ink-3">{s.mo}</p>
                {xemTruoc ? (
                  <button type="button" className={`${NUT_CONG_CU_NHO} shrink-0 ${dangXem || !hep ? "lg:hidden" : ""}`} onClick={xemTruoc}>
                    <BieuTuong ten="eye" className="h-3.5 w-3.5" />
                    Xem trước
                  </button>
                ) : null}
              </div>
            ) : null}
            {s.muc && !loc ? (
              <p className="mx-5 mb-2 rounded-lg bg-brand-nhat px-3 py-2 text-xs text-brand-chu">
                Nội dung từng mục sửa ở{" "}
                <Link href={`/${s.muc}`} className="font-semibold underline">
                  {TEN_MUC[s.muc] ?? s.muc}
                </Link>
                . Ở đây chỉ là chữ của khung ngoài.
              </p>
            ) : null}
            {hien.map((o, i) => {
              const phan = nhieuPhan && (i === 0 || hien[i - 1]?.tep !== o.tep) ? tenPhan(o.tep, s.id) : null;
              return [
                phan ? (
                  <h4 key={`p-${o.id}`} className={`px-5 pb-1 text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase ${i ? "mt-3 border-t border-line-nhat pt-4" : "pt-1"}`}>
                    {phan}
                  </h4>
                ) : null,
                <DongChu key={o.id} o={o} an={loc && o.banNhap === null} />,
              ];
            })}
            {s.o.length > hien.length ? (
              <div className="px-5 py-2">
                <button type="button" onClick={() => datHetCa(true)} className="h-9 w-full rounded-lg border border-dashed border-line text-sm text-ink-2 transition hover:bg-soft">
                  Hiện thêm {s.o.length - hien.length} ô chữ
                </button>
              </div>
            ) : null}
            {s.ds ? (
              <div hidden={loc && !s.ds.banNhap} className="px-5 pt-2">
                <SuaDanhSach ds={s.ds} />
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  );
}
