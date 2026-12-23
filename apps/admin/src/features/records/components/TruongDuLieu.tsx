"use client";

import dynamic from "next/dynamic";
import { useContext, useId, useState, useTransition } from "react";
import { anhXem } from "@/lib/duong-anh";
import { coDinhDang, SoiChu } from "@/components/common/SoiChu";
import { TD, TH } from "@/components/layout/Bang";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { baoNoi } from "@/components/common/BaoNoi";
import { layAnhChon } from "@/features/media/actions";
import type { AnhChon } from "@/features/media/components/ChonAnh";
import { luaChonMa } from "@kiosk-ai/shared/utils";
import { DUONG_TRANG_CHU } from "@kiosk-ai/shared/schema";
import { HopXacNhan } from "@/components/common/HopThoai";
import { LoiO, LoiTheoO, NhacDai, useLoiO } from "@/components/common/LoiO";
import { ngayPhongVan } from "@/lib/trang-thai";
import { ONgay } from "@/components/common/ONgay";
import { NHAN_VANG, NUT_CONG_CU_NHO } from "@/components/common/ui";
import {
  anhXoaDuoc,
  anTheoAnh,
  chiemCaHang,
  chuDai,
  giongNhau,
  kieuDanhSach,
  laAnh,
  laDoiTuong,
  NHAN,
  nhanCot,
  nhanCua,
  NUT_DONG,
  oDai,
  oNhap,
  rongTheoMau,
  soDong,
  tenDong,
  type DoiTuong,
  type GiaTri,
} from "@/features/records/o-sua";
import { goiAnToan } from "@/lib/goi-an-toan";

export { rongTheoMau, type GiaTri } from "@/features/records/o-sua";

/** Công tắc bật tắt (như Switch của ERP), dùng cho trường đúng/sai. */
export function CongTac({ bat, doi, nhan, sua = false }: { bat: boolean; doi: (b: boolean) => void; nhan: string; sua?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={bat}
      aria-label={nhan}
      onClick={() => doi(!bat)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none ${bat ? "bg-brand" : "bg-ink-3/40"} ${sua ? "ring-2 ring-warn-vien" : ""}`}
    >
      <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-the shadow-sm transition-transform ${bat ? "translate-x-4" : ""}`} />
    </button>
  );
}

/** Xem trước chữ có định dạng (**đậm**, [[chờ chốt]]) như trên web. */
function XemTrenWeb({ v }: { v: string }) {
  return coDinhDang(v) ? (
    <span className="mt-1 block text-xs text-ink-2">
      Trên web: <SoiChu chu={v} />
    </span>
  ) : null;
}

const HopChonAnh = dynamic(() => import("@/features/media/components/HopChonAnh").then((m) => m.HopChonAnh), { ssr: false });

/** Ô ảnh: ảnh nhỏ có dấu bút, tên tệp, nút Đổi ảnh và Xoá. Danh sách ảnh của thư viện chỉ lấy khi mở. */
function OAnh({ id, v, sua, xoaDuoc, nhan, doi }: { id?: string; v: string; sua: boolean; xoaDuoc: boolean; nhan: string; doi: (m: string) => void }) {
  const [ds, datDs] = useState<AnhChon[] | null>(null);
  const [dang, batDau] = useTransition();
  const mo = () =>
    batDau(async () => {
      const kq = await goiAnToan(layAnhChon);
      if (kq.ok) datDs(kq.ds);
      else baoNoi(kq.loi, true);
    });
  const viec = v ? "Đổi ảnh" : "Chọn ảnh";
  return (
    <div className={`flex items-center gap-3 rounded-lg border p-2 ${sua ? "border-warn-vien bg-warn-nhat" : "border-line bg-the"}`}>
      <button
        type="button"
        disabled={dang}
        title={viec}
        aria-label={`${viec}: ${nhan}`}
        onClick={mo}
        className="relative grid h-16 w-24 shrink-0 place-items-center overflow-hidden rounded-md bg-soft text-ink-3 ring-1 ring-line transition hover:ring-2 hover:ring-brand"
      >
        {v ? <img src={anhXem(v)} alt="" className={`h-full w-full object-cover ${dang ? "opacity-40" : ""}`} /> : <BieuTuong ten="anh" className="h-6 w-6" />}
        <span className="absolute right-1 bottom-1 grid h-6 w-6 place-items-center rounded-full bg-the text-brand-chu shadow-the ring-1 ring-line">
          <BieuTuong ten={v ? "pen" : "plus"} className="h-3.5 w-3.5" />
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 truncate text-xs text-ink-2" title={v}>
          {v ? v.split("/").pop() : "Chưa có ảnh"}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button id={id} type="button" className={NUT_CONG_CU_NHO} disabled={dang} onClick={mo}>
            <BieuTuong ten={v ? "pen" : "plus"} className="h-3.5 w-3.5" />
            {dang ? "Đang mở..." : viec}
          </button>
          {v && xoaDuoc ? (
            <button type="button" className={`${NUT_CONG_CU_NHO} text-loi`} onClick={() => doi("")} aria-label={`Xoá ảnh: ${nhan}`}>
              <BieuTuong ten="trash" className="h-3.5 w-3.5" />
              Xoá
            </button>
          ) : null}
        </div>
      </div>
      {ds ? <HopChonAnh ds={ds} giaTri={v} chon={(a) => doi(a.duong)} dong={() => datDs(null)} /> : null}
    </div>
  );
}

/** Ô chữ không nhãn (dùng trong ô bảng và trong trường có nhãn). Ô mang mã nội bộ (biểu tượng, màu...) thì là ô chọn; `cha`: đối tượng chứa ô. */
function OChu({ id, khoa, cha, v, goc, doi, nhan, dongToiThieu = 2, moiDong, luonDai, loi }: { id?: string; khoa: string; cha?: GiaTri; v: string; goc: GiaTri | undefined; doi: (m: GiaTri) => void; nhan: string; dongToiThieu?: number; moiDong?: number; luonDai?: boolean; loi?: string }) {
  const sua = v !== goc;
  const sai = loi ? { "aria-invalid": true } : {};
  const vienSai = loi ? " !border-loi" : "";
  const chon = luaChonMa(khoa, cha);
  if (chon)
    return (
      <select id={id} className={oNhap(sua)} value={v} onChange={(e) => doi(e.target.value)} aria-label={id ? undefined : nhan}>
        {Object.hasOwn(chon, v) ? null : <option value={v}>{v || "Chọn..."}</option>}
        {Object.entries(chon).map(([k, ten]) => (
          <option key={k} value={k}>
            {ten}
          </option>
        ))}
      </select>
    );
  if (laAnh(khoa)) return <OAnh id={id} v={v} sua={sua} xoaDuoc={anhXoaDuoc(khoa)} nhan={nhan} doi={doi} />;
  const o = (luonDai ?? chuDai(khoa, v)) ? (
    <textarea id={id} {...sai} rows={soDong(v, dongToiThieu, moiDong)} className={oDai(sua) + vienSai} value={v} onChange={(e) => doi(e.target.value)} aria-label={id ? undefined : nhan} />
  ) : (
    <input id={id} {...sai} className={oNhap(sua) + vienSai} value={v} onChange={(e) => doi(e.target.value)} aria-label={id ? undefined : nhan} />
  );
  return o;
}

/** "[[01/01/2027]]" hoặc "01/01/2027" thành ngày của ô chọn; chữ khác (vd "khi ký hợp đồng") thì null. */
function docNgay(v: string): { iso: string; choChot: boolean } | null {
  const m = /^(\[\[)?(\d{2})\/(\d{2})\/(\d{4})(\]\])?$/.exec(v.trim());
  return m && !!m[1] === !!m[5] ? { iso: `${m[4]}-${m[3]}-${m[2]}`, choChot: !!m[1] } : null;
}

/** Ngày áp dụng: chọn trên lịch, ô tích "Chờ chốt" thay cho việc gõ cặp [[ ]] (còn chờ chốt thì web tô vàng, Google chưa lập chỉ mục). */
function ONgayApDung({ id, ngay, sua, doi }: { id: string; ngay: { iso: string; choChot: boolean }; sua: boolean; doi: (m: string) => void }) {
  const ghi = (iso: string, choChot: boolean) => {
    const chu = iso.split("-").reverse().join("/");
    doi(choChot ? `[[${chu}]]` : chu);
  };
  return (
    <div className="flex items-center gap-3">
      <ONgay id={id} required className={oNhap(sua)} value={ngay.iso} onChange={(e) => (e.target.value ? ghi(e.target.value, ngay.choChot) : undefined)} />
      <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-sm text-ink-2">
        <input type="checkbox" className="h-4 w-4 accent-brand" checked={ngay.choChot} onChange={(e) => ghi(ngay.iso, e.target.checked)} />
        Chờ chốt
      </label>
    </div>
  );
}

interface Props {
  /** Đường tới ô trong bản ghi, để lấy đúng câu báo lỗi của ô (LoiTheoO). */
  duong?: string;
  /** Tên cột cho danh sách dạng lưới (vd khối Bảng: lấy từ "Tiêu đề cột"). */
  tenCot?: string[];
  khoa: string;
  /** Đối tượng chứa ô này. */
  cha?: GiaTri;
  v: GiaTri;
  goc: GiaTri | undefined;
  doi: (moi: GiaTri) => void;
}

/**
 * Một trường trong lưới 2 cột: nhãn trên, ô dưới. Chữ ngắn, số, bật tắt chiếm một cột;
 * chữ dài, danh sách, nhóm con chiếm cả hàng. Ô khác bản đang chạy có viền vàng.
 */
export function TruongDuLieu({ duong, khoa, cha, v, goc, doi, tenCot }: Props) {
  const id = useId();
  const loi = useLoiO(duong);
  const nhan = nhanCua(khoa);
  const hang = chiemCaHang(khoa, v) ? "sm:col-span-2" : "";

  if (typeof v === "string") {
    const ngayApDung = khoa === "apDungTu" ? docNgay(v) : null;
    return (
      <div className={`min-w-0 ${hang}`}>
        <label htmlFor={id} className={NHAN}>
          {nhan}
          {v.includes("[[") ? <span className={NHAN_VANG}>chờ chốt</span> : null}
        </label>
        {khoa === "capNhat" ? (
          <>
            <output id={id} className="flex h-9 items-center rounded-lg bg-soft px-3 text-sm text-ink-2 tabular-nums">
              {ngayPhongVan(v)}
            </output>
            <span className="mt-1 block text-xs text-ink-3">Tự ghi ngày hôm đó khi bấm Xuất bản</span>
          </>
        ) : ngayApDung ? (
          <ONgayApDung id={id} ngay={ngayApDung} sua={v !== goc} doi={doi} />
        ) : (
          <OChu id={id} khoa={khoa} cha={cha} v={v} goc={goc} doi={doi} nhan={nhan} loi={loi} />
        )}
        <XemTrenWeb v={v} />
        <LoiO chu={loi} />
        {duong === "seo.tieuDe" ? <NhacDai la="tieu-de" chu={v} /> : null}
        {duong === "seo.moTa" ? <NhacDai la="mo-ta" chu={v} /> : null}
      </div>
    );
  }
  if (typeof v === "number")
    return (
      <div className="min-w-0">
        <label htmlFor={id} className={NHAN}>
          {nhan}
        </label>
        <input id={id} type="number" className={`${oNhap(v !== goc)} tabular-nums`} value={v} onChange={(e) => doi(Number(e.target.value))} onWheel={(e) => e.currentTarget.blur()} />
      </div>
    );
  if (typeof v === "boolean")
    return (
      <div className="min-w-0">
        <span className={NHAN}>{nhan}</span>
        <span className="flex h-9 items-center gap-2.5 text-sm text-ink-2">
          <CongTac bat={v} doi={doi} nhan={nhan} sua={v !== goc} />
          {v ? "Bật" : "Tắt"}
        </span>
      </div>
    );
  if (Array.isArray(v))
    return (
      <div className={`min-w-0 ${hang}`}>
        <p className={NHAN}>
          {nhan}
          <span className="font-normal text-ink-3">· {v.length} dòng</span>
        </p>
        <div className="overflow-hidden rounded-lg border border-line">
          <BangLap duong={duong} khoa={khoa} v={v} goc={goc} doi={doi} tenCot={tenCot} />
        </div>
      </div>
    );
  if (laDoiTuong(v))
    return (
      <fieldset className={`min-w-0 rounded-lg border border-line px-4 pt-1 pb-4 ${hang}`}>
        <legend className="px-1 text-[0.8125rem] font-semibold text-ink">{nhan}</legend>
        <LuoiTruong duong={duong} v={v} goc={goc} doi={doi} />
      </fieldset>
    );
  return null;
}

/** Các trường của một đối tượng xếp lưới 2 cột (bỏ khoá "kieu": tên kiểu đã hiện ở đầu khối). */
export function LuoiTruong({ duong, v, goc, doi }: { duong?: string; v: DoiTuong; goc: GiaTri | undefined; doi: (m: GiaTri) => void }) {
  const gocDt = laDoiTuong(goc) ? goc : {};
  // Khối Bảng: "Tiêu đề cột" làm đầu cột cho lưới "Các hàng".
  const cotBang = Array.isArray(v.cot) ? v.cot.map((c) => (typeof c === "string" ? c : "")) : undefined;
  return (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
      {Object.entries(v).map(([k, x]) =>
        k === "kieu" || anTheoAnh(k, v) ? null : <TruongDuLieu key={k} duong={duong && `${duong}.${k}`} khoa={k} cha={v} v={x} goc={gocDt[k]} doi={(m) => doi({ ...v, [k]: m })} tenCot={k === "hang" ? cotBang : undefined} />,
      )}
    </div>
  );
}

const coChu = (x: GiaTri | undefined): boolean => (typeof x === "string" ? !!x.trim() : Array.isArray(x) ? x.some(coChu) : laDoiTuong(x) ? Object.entries(x).some(([k, y]) => k !== "kieu" && !luaChonMa(k, x) && coChu(y)) : false);

/** Nút lên, xuống, xoá của một dòng. Dòng có chữ, hoặc dòng cuối cùng còn lại, thì hỏi trước khi xoá. */
function NutDong({ i, n, dong, giu, len, xuong, xoa }: { /** Lý do không cho xoá dòng này. */ giu?: string; i: number; n: number; dong: GiaTri | undefined; len: () => void; xuong: () => void; xoa: () => void }) {
  const [hoi, datHoi] = useState(false);
  const ten = dong === undefined ? "" : typeof dong === "string" ? dong : tenDong(dong, i).ten;
  return (
    <span className="flex items-center justify-end gap-0.5">
      <button type="button" className={NUT_DONG} disabled={i === 0} onClick={len} aria-label={`Đưa dòng ${i + 1} lên`} title="Đưa lên">
        <BieuTuong ten="up" className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={NUT_DONG} disabled={i === n - 1} onClick={xuong} aria-label={`Đưa dòng ${i + 1} xuống`} title="Đưa xuống">
        <BieuTuong ten="down" className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={`${NUT_DONG} hover:bg-loi-nhat hover:text-loi`} disabled={!!giu} onClick={() => (coChu(dong) ? datHoi(true) : xoa())} aria-label={`Xoá dòng ${i + 1}`} title={giu ?? "Xoá dòng"}>
        <BieuTuong ten="trash" className="h-3.5 w-3.5" />
      </button>
      {hoi ? (
        <span className="text-left whitespace-normal">
          <HopXacNhan tieuDe={`Xoá dòng ${i + 1}?`} nut="Xoá dòng" nguy lam={async () => ({ ok: true })} dong={() => datHoi(false)} sau={xoa}>
            <p>“{ten.length > 120 ? `${ten.slice(0, 120)}…` : ten}” sẽ không còn trong danh sách. Web chỉ đổi khi bạn xuất bản.</p>
            {n === 1 ? <p className="text-warn">Đây là dòng cuối cùng, xoá xong danh sách này trống trên web.</p> : null}
          </HopXacNhan>
        </span>
      ) : null}
    </span>
  );
}

/** Một giá trị đơn không nhãn (chữ, số, bật tắt) trong ô bảng. */
function ODon({ khoa, cha, v, goc, doi, nhan }: { khoa: string; cha?: GiaTri; v: GiaTri; goc: GiaTri | undefined; doi: (m: GiaTri) => void; nhan: string }) {
  const chu = typeof v === "string" ? v : "";
  if (typeof v === "boolean") return <CongTac bat={v} doi={doi} nhan={nhan} sua={v !== goc} />;
  if (typeof v === "number")
    return <input type="number" className={`${oNhap(v !== goc)} tabular-nums`} value={v} onChange={(e) => doi(Number(e.target.value))} onWheel={(e) => e.currentTarget.blur()} aria-label={nhan} />;
  return <OChu khoa={khoa} cha={cha} v={chu} goc={goc} doi={doi} nhan={nhan} dongToiThieu={1} moiDong={14} luonDai={chu.length > 16} />;
}

/** Ô của bảng lưới: giá trị đơn thì một ô nhập; đối tượng nhỏ thì mỗi trường một dòng có nhãn mờ bên trái. */
function OLuoi({ v, goc, doi, nhan }: { v: GiaTri; goc: GiaTri | undefined; doi: (m: GiaTri) => void; nhan: string }) {
  if (!laDoiTuong(v))
    return (
      <>
        <ODon khoa="o" v={v} goc={goc} doi={doi} nhan={nhan} />
        {typeof v === "string" ? <XemTrenWeb v={v} /> : null}
      </>
    );
  const gocDt = laDoiTuong(goc) ? goc : {};
  // Trải phẳng hai tầng: {nhan: {mau, chu}} thành "Màu", "Chữ".
  const la: { duong: [string, string?]; x: GiaTri; g: GiaTri | undefined }[] = [];
  for (const [k, x] of Object.entries(v)) {
    const g = gocDt[k];
    if (laDoiTuong(x)) for (const [k2, y] of Object.entries(x)) la.push({ duong: [k, k2], x: y, g: laDoiTuong(g) ? g[k2] : undefined });
    else la.push({ duong: [k], x, g });
  }
  return (
    <div className="space-y-1.5">
      {la.map(({ duong: [k, k2], x, g }) => {
        const ten = nhanCot(k2 ?? k);
        const doiLa = (m: GiaTri) => {
          const cu = v[k];
          doi({ ...v, [k]: k2 && laDoiTuong(cu) ? { ...cu, [k2]: m } : m });
        };
        return (
          <div key={`${k}.${k2 ?? ""}`}>
            <span className="mb-0.5 block text-[0.6875rem] font-medium text-ink-2">{ten}</span>
            <ODon khoa={k2 ?? k} cha={k2 ? v[k] : v} v={x} goc={g} doi={doiLa} nhan={`${nhan}: ${ten}`} />
          </div>
        );
      })}
    </div>
  );
}

/** Dòng Trang chủ của menu chính. */
const laTrangChu = (x: GiaTri | undefined) => laDoiTuong(x) && x.duongDan === DUONG_TRANG_CHU;

function NutThem({ them }: { them: () => void }) {
  return (
    <button type="button" onClick={them} className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-brand-chu hover:underline">
      <BieuTuong ten="plus" className="h-4 w-4" />
      Thêm dòng
    </button>
  );
}

/**
 * Danh sách lặp sửa tại chỗ. Dòng chữ, dòng đối tượng ngắn: bảng có STT, cột ô nhập không nhãn,
 * cột thao tác lên/xuống/xoá, dòng "Thêm dòng" cuối bảng. Dòng phức tạp: mỗi dòng một khối có đầu khối.
 * `tran`: nằm sát mép thẻ (không viền riêng), lề trái phải theo thẻ.
 */
export function BangLap({ duong, khoa, v, goc, doi, tran = false, tenCot: tenCotLuoi }: { duong?: string; khoa: string; v: GiaTri[]; goc: GiaTri | undefined; doi: (m: GiaTri) => void; tran?: boolean; tenCot?: string[] }) {
  const gocMang = Array.isArray(goc) ? goc : [];
  const loi = useContext(LoiTheoO);
  const mau = v[0] ?? gocMang[0];
  const kieu = kieuDanhSach(v, mau);
  const doiDong = (i: number, m: GiaTri) => doi(v.map((y, j) => (j === i ? m : y)));
  const doiCho = (a: number, b: number) => {
    const moi = [...v];
    const x = moi[a];
    const y = moi[b];
    if (x === undefined || y === undefined) return;
    moi[a] = y;
    moi[b] = x;
    doi(moi);
  };
  const nut = (i: number) => <NutDong i={i} n={v.length} dong={v[i]} giu={khoa === "menuChinh" && laTrangChu(v[i]) ? "Menu phải có dòng Trang chủ, không xoá được" : undefined} len={() => doiCho(i - 1, i)} xuong={() => doiCho(i, i + 1)} xoa={() => doi(v.filter((_, j) => j !== i))} />;
  const them = mau !== undefined ? () => doi([...v, rongTheoMau(mau)]) : null;
  const le = tran ? "first:pl-5 last:pr-5" : "";

  if (!v.length && !them) return <p className="px-5 py-6 text-center text-sm text-ink-3">Chưa có dòng nào.</p>;

  if (kieu.loai === "phuc")
    return (
      <div>
        {v.map((x, i) => {
          const ten = tenDong(x, i);
          const sua = !giongNhau(x, gocMang[i]);
          return (
            <div key={i} className="border-b border-line last:border-b-0">
              <div className={`flex items-center gap-3 bg-soft/60 py-2 ${tran ? "px-5" : "px-4"}`}>
                <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-md bg-the px-1 text-xs font-semibold text-ink-2 tabular-nums ring-1 ring-line">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm">
                  <b className="font-semibold text-ink">{ten.ten}</b>
                  {ten.phu ? <span className="ml-2 text-ink-3">{ten.phu}</span> : null}
                </span>
                {sua ? <span className={NHAN_VANG}>Đã sửa</span> : null}
                {nut(i)}
              </div>
              <div className={tran ? "px-5 py-4" : "p-4"}>
                {laDoiTuong(x) ? (
                  <LuoiTruong v={x} goc={gocMang[i]} doi={(m) => doiDong(i, m)} />
                ) : Array.isArray(x) ? (
                  <div className="overflow-hidden rounded-lg border border-line">
                    <BangLap khoa={khoa} v={x} goc={gocMang[i]} doi={(m) => doiDong(i, m)} />
                  </div>
                ) : typeof x === "string" ? (
                  <OChu khoa={khoa} v={x} goc={gocMang[i]} doi={(m) => doiDong(i, m)} nhan={`${nhanCua(khoa)} ${i + 1}`} />
                ) : (
                  <TruongDuLieu khoa={khoa} v={x} goc={gocMang[i]} doi={(m) => doiDong(i, m)} />
                )}
              </div>
            </div>
          );
        })}
        {them ? (
          <div className={`border-t border-line py-2.5 ${tran ? "px-5" : "px-4"}`}>
            <NutThem them={them} />
          </div>
        ) : null}
      </div>
    );

  if (kieu.loai === "luoi") {
    const soCot = Array.from({ length: kieu.soCot }, (_, j) => j);
    // Ô thiếu ở một hàng: thêm theo khuôn ô cùng cột ở hàng khác.
    const mauCot = (j: number): GiaTri => rongTheoMau(v.map((h) => (Array.isArray(h) ? h[j] : undefined)).find((o) => o !== undefined) ?? "");
    return (
      <div className="cuon-manh overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-soft/40">
              <th scope="col" className={`${TH} w-12 ${le}`}>
                #
              </th>
              {soCot.map((j) => (
                <th key={j} scope="col" className={TH}>
                  {tenCotLuoi?.[j] || `Cột ${j + 1}`}
                </th>
              ))}
              <th scope="col" className={`${TH} w-28 text-right ${le}`}>
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody>
            {v.map((h, i) => {
              const hang = Array.isArray(h) ? h : [];
              const gh = gocMang[i];
              const gocHang = Array.isArray(gh) ? gh : [];
              return (
                <tr key={i} className={`border-b border-line-nhat align-top transition-colors hover:bg-soft/50 ${gh === undefined ? "bg-brand-nhat/40" : ""}`}>
                  <td className={`${TD} ${le} pt-4 text-xs font-medium text-ink-3 tabular-nums`}>{i + 1}</td>
                  {soCot.map((j) => {
                    const o = hang[j];
                    return (
                      <td key={j} className="min-w-40 px-2 py-2">
                        {o === undefined ? (
                          <button type="button" className="h-9 text-xs font-medium text-brand-chu hover:underline" onClick={() => doiDong(i, [...hang, ...soCot.slice(hang.length, j + 1).map(mauCot)])}>
                            + Thêm ô
                          </button>
                        ) : (
                          <OLuoi v={o} goc={gocHang[j]} doi={(m) => doiDong(i, hang.map((y, t) => (t === j ? m : y)))} nhan={`Hàng ${i + 1} cột ${j + 1}`} />
                        )}
                      </td>
                    );
                  })}
                  <td className={`${TD} ${le} pt-3.5`}>{nut(i)}</td>
                </tr>
              );
            })}
          </tbody>
          {them ? (
            <tfoot>
              <tr>
                <td colSpan={kieu.soCot + 2} className={`py-2.5 ${tran ? "px-5" : "px-4"}`}>
                  <NutThem them={them} />
                </td>
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    );
  }

  const cot = kieu.loai === "phang" ? kieu.cot : [];
  const tenCot = kieu.loai === "phang" ? cot.map(nhanCot) : ["Nội dung"];
  const laBat = (k: string) => typeof (laDoiTuong(mau) ? mau[k] : undefined) === "boolean";
  const laSo = (k: string) => typeof (laDoiTuong(mau) ? mau[k] : undefined) === "number";

  return (
    <div className="cuon-manh overflow-x-auto">
      {/* Mobile: mỗi dòng xếp dọc, nhãn trên từng ô; desktop: bảng. */}
      <table className="block w-full text-sm sm:table">
        <thead className="hidden sm:table-header-group">
          <tr className="border-b border-line bg-soft/40">
            <th scope="col" className={`${TH} w-12 ${le}`}>
              #
            </th>
            {tenCot.map((t, j) => (
              <th key={j} scope="col" className={`${TH} ${laBat(cot[j] ?? "") ? "w-28 text-center" : laSo(cot[j] ?? "") ? "w-32" : ""}`}>
                {t}
              </th>
            ))}
            <th scope="col" className={`${TH} w-28 text-right ${le}`}>
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="block sm:table-row-group">
          {v.map((x, i) => {
            const g = gocMang[i];
            const moi = g === undefined;
            return (
              <tr key={i} className={`flex flex-wrap items-end border-b border-line-nhat px-2 py-2 align-top transition-colors hover:bg-soft/50 sm:table-row sm:p-0 ${moi ? "bg-brand-nhat/40" : ""}`}>
                <td className={`${TD} ${le} hidden pt-4 text-xs font-medium text-ink-3 tabular-nums sm:table-cell`}>{i + 1}</td>
                {kieu.loai === "chu" ? (
                  <td className="min-w-0 flex-1 px-2 py-2 sm:table-cell">
                    {typeof x === "string" ? (
                      <>
                        <OChu khoa={khoa} v={x} goc={g} doi={(m) => doiDong(i, m)} nhan={`${nhanCua(khoa)} dòng ${i + 1}`} dongToiThieu={1} moiDong={130} />
                        <XemTrenWeb v={x} />
                      </>
                    ) : (
                      <input type="number" className={oNhap(x !== g)} value={typeof x === "number" ? x : 0} onChange={(e) => doiDong(i, Number(e.target.value))} aria-label={`${nhanCua(khoa)} dòng ${i + 1}`} />
                    )}
                  </td>
                ) : (
                  cot.map((k) => {
                    const dt: DoiTuong = laDoiTuong(x) ? x : {};
                    const o = dt[k];
                    const og = laDoiTuong(g) ? g[k] : undefined;
                    const nhan = `${nhanCot(k)} dòng ${i + 1}`;
                    const loiO = duong ? loi[`${duong}.${i}.${k}`] : undefined;
                    const doiO = (m: GiaTri) => doiDong(i, { ...dt, [k]: m });
                    return (
                      <td key={k} className={`px-2 py-2 sm:table-cell ${typeof o === "boolean" ? "sm:text-center" : "basis-full"}`}>
                        <span className="mb-1 block text-xs font-medium text-ink-2 sm:hidden">{nhanCot(k)}</span>
                        {typeof o === "boolean" ? (
                          <span className="inline-flex h-9 items-center">
                            <CongTac bat={o} doi={doiO} nhan={nhan} sua={o !== og} />
                          </span>
                        ) : typeof o === "number" ? (
                          <input type="number" className={`${oNhap(o !== og)} tabular-nums`} value={o} onChange={(e) => doiO(Number(e.target.value))} onWheel={(e) => e.currentTarget.blur()} aria-label={nhan} />
                        ) : (
                          <>
                            <OChu khoa={k} cha={dt} v={typeof o === "string" ? o : ""} goc={og} doi={doiO} nhan={nhan} dongToiThieu={1} moiDong={28} luonDai={typeof o === "string" && o.length > 28} loi={loiO} />
                            <LoiO chu={loiO} />
                            {typeof o === "string" ? <XemTrenWeb v={o} /> : null}
                          </>
                        )}
                      </td>
                    );
                  })
                )}
                <td className={`${le} ml-auto px-2 py-2.5 align-middle sm:table-cell sm:px-4 sm:py-3 sm:pt-3.5`}>{nut(i)}</td>
              </tr>
            );
          })}
          {!v.length ? (
            <tr>
              <td colSpan={tenCot.length + 2} className="px-4 py-8 text-center text-sm text-ink-3">
                Chưa có dòng nào.
              </td>
            </tr>
          ) : null}
        </tbody>
        {them ? (
          <tfoot className="block sm:table-footer-group">
            <tr>
              <td colSpan={tenCot.length + 2} className={`py-2.5 ${tran ? "px-5" : "px-4"}`}>
                <NutThem them={them} />
              </td>
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
