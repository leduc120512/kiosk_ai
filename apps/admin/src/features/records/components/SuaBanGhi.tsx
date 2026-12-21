"use client";

import { useEffect, useState, useTransition } from "react";
import { boBanNhap, luuBanNhap, xuatBan } from "@/features/records/actions";
import type { CauHinhSite, ChinhSach, GiaiPhap } from "@kiosk-ai/shared/types";
import { TieuDeThe } from "@/components/layout/Bang";
import { VaoDauTrang } from "@/components/layout/VaoDauTrang";
import { NHAN_TIM, NHAN_VANG, NHAN_XANH, NUT_CHINH, NUT_PHU, THE } from "@/components/common/ui";
import { datP, giongNhau, laDoiTuong, layP, nhanCua, type GiaTri } from "@/features/records/o-sua";
import { BangLap, TruongDuLieu } from "./TruongDuLieu";

export interface NhomTruong {
  ten: string;
  mo: string;
  /** Đường dẫn khoá trong bản ghi, vd "ten", "muc.2". */
  khoa: string[];
  /** Mã tab (dùng cho #mã trên địa chỉ). Mặc định "phan-<số>". */
  id?: string;
  /** Tên ngắn trên tab, nav (mặc định là `ten`). */
  tab?: string;
  /** Nhóm chỉ là một danh sách: đơn vị đếm ở chân thẻ, vd "mục" (mặc định "dòng"). */
  donVi?: string;
  /** Dòng gợi ý ở chân thẻ. */
  goiY?: string;
}

/** Tab thêm không thuộc bản ghi (vd Phòng ban ở Thông tin chung), nội dung dựng sẵn ở máy chủ. */
export interface TabThem {
  id: string;
  ten: string;
  so?: number;
  noiDung: React.ReactNode;
}

interface Props {
  loai: "giai-phap" | "chinh-sach" | "cau-hinh";
  slug: string;
  giaTri: GiaTri;
  banNhap: GiaTri | null;
  nhom: NhomTruong[];
  nutXuatBan: string;
  /**
   * Bố cục: "xep" xếp các thẻ chồng nhau; "tab" mỗi nhóm một tab ngang (như màn Thiết lập của ERP);
   * "cot" cột trái là tóm tắt + danh sách phần, giữa là phần đang chọn (như màn Chi tiết của ERP).
   */
  boCuc?: "xep" | "tab" | "cot";
  /** Thẻ tóm tắt đầu cột trái (bố cục "cot"). */
  tomTat?: React.ReactNode;
  /** Tab thêm sau các nhóm (bố cục "tab"). */
  tabThem?: TabThem[];
}

/** Khoá hiện trong một nhóm: nhóm chỉ có một đối tượng (vd "muc.2", "lienHe.mangXaHoi") thì mở ra từng ô con. */
function khoaHien(n: NhomTruong, ban: GiaTri): string[] {
  const co = n.khoa.filter((k) => layP(ban, k) !== undefined);
  const dau = co[0];
  if (co.length === 1 && dau) {
    const v = layP(ban, dau);
    if (laDoiTuong(v)) return Object.keys(v).map((k) => `${dau}.${k}`);
  }
  return co;
}

const idNhom = (n: NhomTruong, i: number) => n.id ?? `phan-${i + 1}`;

/** Sửa một giải pháp, chính sách hoặc thông tin chung theo nhóm: Lưu nháp, Xuất bản, Bỏ thay đổi ở đầu trang. */
export function SuaBanGhi({ loai, slug, giaTri, banNhap, nhom, nutXuatBan, boCuc = "xep", tomTat, tabThem = [] }: Props) {
  const dangHien = banNhap ?? giaTri;
  const [ban, datBan] = useState<GiaTri>(dangHien);
  const [tb, datTb] = useState<{ loi: boolean; chu: string } | null>(null);
  const [dang, batDau] = useTransition();
  // Máy chủ đổi bản ghi (lưu, xuất bản tự ghi ngày cập nhật, bỏ nháp): lấy bản mới nếu người dùng chưa gõ gì thêm.
  const khoaProp = JSON.stringify(dangHien);
  const [propTruoc, datPropTruoc] = useState(khoaProp);
  if (khoaProp !== propTruoc) {
    datPropTruoc(khoaProp);
    if (JSON.stringify(ban) === propTruoc) datBan(dangHien);
  }
  const chuaLuu = JSON.stringify(ban) !== khoaProp;

  const nhomHien = nhom.map((n, i) => ({ n, id: idNhom(n, i), khoa: khoaHien(n, ban) })).filter((x) => x.khoa.length);
  const [chon, datChon] = useState(nhomHien[0]?.id ?? "");
  // Mở đúng tab theo #mã trên địa chỉ (vd link "/thong-tin#phong-ban" từ màn khác).
  useEffect(() => {
    const theoDiaChi = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (h) datChon(h);
    };
    theoDiaChi();
    window.addEventListener("hashchange", theoDiaChi);
    return () => window.removeEventListener("hashchange", theoDiaChi);
  }, []);
  const chonTab = (id: string) => {
    datChon(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  const chay = (viec: () => Promise<{ ok: true; thongBao?: string } | { ok: false; loi: string }>) =>
    batDau(async () => {
      const kq = await viec();
      datTb(kq.ok ? { loi: false, chu: kq.thongBao ?? "Xong." } : { loi: true, chu: kq.loi });
    });

  const daSua = (n: NhomTruong) => n.khoa.some((k) => !giongNhau(layP(ban, k), layP(giaTri, k)));
  /** Nhóm chỉ là một danh sách thì đếm số dòng (hiện trên tab, nav, chân thẻ). */
  const demNhom = (khoa: string[]) => {
    const v = khoa.length === 1 && khoa[0] ? layP(ban, khoa[0]) : undefined;
    return Array.isArray(v) ? v.length : undefined;
  };

  const the = (x: (typeof nhomHien)[number]) => {
    const { n, khoa } = x;
    // Gom các ô liền nhau thành lưới; danh sách đứng riêng, sát mép thẻ.
    const khoi: { mang: boolean; khoa: string[] }[] = [];
    for (const k of khoa) {
      const mang = Array.isArray(layP(ban, k));
      const cuoi = khoi[khoi.length - 1];
      if (!mang && cuoi && !cuoi.mang) cuoi.khoa.push(k);
      else khoi.push({ mang, khoa: [k] });
    }
    const dem = demNhom(khoa);
    return (
      <section key={x.id} id={boCuc === "xep" ? x.id : undefined} className={`overflow-hidden ${THE}`}>
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <TieuDeThe ten={n.ten} mo={n.mo} />
          {daSua(n) ? <span className={NHAN_VANG}>Đã sửa</span> : null}
        </header>
        {khoi.map((b, j) => {
          const vien = j > 0 ? "border-t border-line" : "";
          if (!b.mang)
            return (
              <div key={j} className={`grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2 ${vien}`}>
                {b.khoa.map((k) => (
                  <TruongDuLieu key={k} khoa={k.split(".").pop() ?? k} v={layP(ban, k) ?? ""} goc={layP(giaTri, k)} doi={(m) => datBan(datP(ban, k, m))} />
                ))}
              </div>
            );
          const k = b.khoa[0] ?? "";
          const v = layP(ban, k);
          const ten = k.split(".").pop() ?? k;
          return (
            <div key={j} className={vien}>
              {khoa.length > 1 ? (
                <p className="px-5 pt-4 pb-2 text-[0.8125rem] font-semibold text-ink">
                  {nhanCua(ten)} <span className="font-normal text-ink-3">· {Array.isArray(v) ? v.length : 0} dòng</span>
                </p>
              ) : null}
              <BangLap tran khoa={ten} v={Array.isArray(v) ? v : []} goc={layP(giaTri, k)} doi={(m) => datBan(datP(ban, k, m))} />
            </div>
          );
        })}
        {dem !== undefined ? (
          <footer className="border-t border-line px-5 py-3 text-sm text-ink-2">
            Tổng <b className="font-semibold text-ink tabular-nums">{dem}</b> {n.donVi ?? "dòng"}
            {n.goiY ? <p className="mt-0.5 text-xs text-ink-3">{n.goiY}</p> : null}
          </footer>
        ) : null}
      </section>
    );
  };

  const dauTrang = (
    <VaoDauTrang>
      {chuaLuu ? <span className={NHAN_VANG}>Có thay đổi chưa lưu</span> : banNhap ? <span className={NHAN_TIM}>Nháp chưa xuất bản</span> : <span className={NHAN_XANH}>Đã xuất bản</span>}
      {banNhap || chuaLuu ? (
        <button
          type="button"
          className={NUT_PHU}
          disabled={dang}
          onClick={() => {
            datBan(giaTri);
            if (banNhap) chay(() => boBanNhap(loai, slug));
          }}
        >
          Bỏ thay đổi
        </button>
      ) : null}
      <button type="button" className={NUT_PHU} disabled={!chuaLuu || dang} onClick={() => chay(() => luuBanNhap(loai, slug, ban as unknown as GiaiPhap | ChinhSach | CauHinhSite))}>
        {dang ? "Đang lưu..." : "Lưu nháp"}
      </button>
      <button type="button" className={NUT_CHINH} disabled={!banNhap || chuaLuu || dang} title={chuaLuu ? "Lưu nháp trước rồi xuất bản" : !banNhap ? "Chưa có nháp để xuất bản" : undefined} onClick={() => chay(() => xuatBan(loai, slug))}>
        {nutXuatBan}
      </button>
    </VaoDauTrang>
  );

  const thongBao = tb ? (
    <p role="status" className={`flex items-start gap-3 rounded-lg px-4 py-2.5 text-sm ${tb.loi ? "bg-loi-nhat text-loi" : "bg-ok-nhat text-ok"}`}>
      <span className="min-w-0 flex-1">{tb.chu}</span>
      <button type="button" className="text-xs font-medium underline" onClick={() => datTb(null)}>
        Đóng
      </button>
    </p>
  ) : null;

  if (boCuc === "tab") {
    const ds = [...nhomHien.map((x) => ({ id: x.id, ten: x.n.tab ?? x.n.ten, so: demNhom(x.khoa), sua: daSua(x.n) })), ...tabThem.map((t) => ({ id: t.id, ten: t.ten, so: t.so, sua: false }))];
    const dangChon = ds.some((t) => t.id === chon) ? chon : (ds[0]?.id ?? "");
    return (
      <div className="space-y-4">
        {dauTrang}
        <div role="tablist" aria-label="Các phần" className="cuon-manh flex gap-1 overflow-x-auto border-b border-line">
          {ds.map((t) => {
            const bat = t.id === dangChon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={bat}
                onClick={() => chonTab(t.id)}
                className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${bat ? "border-brand text-brand-chu" : "border-transparent text-ink-2 hover:text-ink"}`}
              >
                {t.ten}
                {t.so !== undefined ? (
                  <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[0.6875rem] font-semibold tabular-nums ${bat ? "bg-brand text-tren-brand" : "bg-soft text-ink-2"}`}>{t.so}</span>
                ) : null}
                {t.sua ? <span className="h-2 w-2 rounded-full bg-warn-vien" title="Đã sửa, chưa lưu" /> : null}
              </button>
            );
          })}
        </div>
        {thongBao}
        {nhomHien.map((x) => (
          <div key={x.id} role="tabpanel" hidden={x.id !== dangChon}>
            {the(x)}
          </div>
        ))}
        {tabThem.map((t) => (
          <div key={t.id} role="tabpanel" hidden={t.id !== dangChon}>
            {t.noiDung}
          </div>
        ))}
      </div>
    );
  }

  if (boCuc === "cot") {
    const dangChon = nhomHien.some((x) => x.id === chon) ? chon : (nhomHien[0]?.id ?? "");
    const hien = nhomHien.find((x) => x.id === dangChon);
    return (
      <div className="grid items-start gap-4 sm:grid-cols-[18rem_minmax(0,1fr)]">
        {dauTrang}
        <aside className="space-y-4 sm:sticky sm:top-20">
          {tomTat}
          <nav aria-label="Các phần" className={`${THE} p-2`}>
            <p className="px-3 pt-2 pb-1.5 text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase">Các phần</p>
            {nhomHien.map((x) => {
              const bat = x.id === dangChon;
              const so = demNhom(x.khoa);
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-current={bat ? "true" : undefined}
                  onClick={() => chonTab(x.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${bat ? "bg-brand-nhat font-medium text-brand-chu" : "text-ink-2 hover:bg-soft hover:text-ink"}`}
                >
                  <span className="min-w-0 flex-1 truncate">{x.n.tab ?? x.n.ten}</span>
                  {daSua(x.n) ? <span className="h-2 w-2 shrink-0 rounded-full bg-warn-vien" title="Đã sửa" /> : null}
                  {so !== undefined ? <span className="text-xs text-ink-3 tabular-nums">{so}</span> : null}
                </button>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0 space-y-4">
          {thongBao}
          {hien ? the(hien) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {dauTrang}
      {thongBao}
      {nhomHien.map((x) => the(x))}
    </div>
  );
}
