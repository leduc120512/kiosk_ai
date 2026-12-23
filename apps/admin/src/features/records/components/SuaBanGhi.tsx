"use client";

import Link from "@/components/common/Link";
import { useEffect, useMemo, useRef, useState } from "react";
import { soSanhBanGhi } from "@kiosk-ai/shared/utils";
import { canhBaoThongTin, loiTheoO, thongTinChungXuatBanSchema } from "@kiosk-ai/shared/schema";
import { boBanNhap, luuBanNhap } from "@/features/records/actions";
import type { CauHinhSite, ChinhSach, GiaiPhap } from "@kiosk-ai/shared/types";
import { CanhBaoRoi } from "@/components/common/CanhBaoRoi";
import { LoiO, LoiTheoO, NhacTheoO, toiOSai } from "@/components/common/LoiO";
import { HopXacNhan } from "@/components/common/HopThoai";
import { DsSeBo } from "@/components/common/DsSeBo";
import { useHanhDong } from "@/components/common/ThongBao";
import { TieuDeThe } from "@/components/layout/Bang";
import { TabDangMo } from "@/components/common/tab-dang-mo";
import { ThanhLuu } from "@/components/common/ThanhLuu";
import { NHAN_VANG, THE } from "@/components/common/ui";
import { anTheoAnh, datP, giongNhau, laDoiTuong, layP, nhanCua, type GiaTri } from "@/features/records/o-sua";
import { useTranhDe } from "@/components/common/tranh-de";
import { HopXuatBanBanGhi } from "./HopXuatBanBanGhi";
import { SuaKhungHinh } from "./SuaKhungHinh";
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
  /** "khung": form riêng chọn chữ, video hoặc ảnh (giải pháp). */
  kieu?: "khung";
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
  /** Mốc lần sửa cuối (mocSua). */
  nen: string;
  nhom: NhomTruong[];
  /**
   * Bố cục: "xep" xếp các thẻ chồng nhau; "tab" mỗi nhóm một tab ngang (như màn Thiết lập của ERP);
   * "cot" cột trái là danh sách phần + tóm tắt, bên phải là phần đang chọn (mobile: danh sách phần thành hàng vuốt ngang).
   */
  boCuc?: "xep" | "tab" | "cot";
  /** Thẻ tóm tắt dưới danh sách phần (bố cục "cot"). */
  tomTat?: React.ReactNode;
  /** Tab thêm sau các nhóm (bố cục "tab"). */
  tabThem?: TabThem[];
}

/** Ô đi kèm ảnh (alt, ảnh cho điện thoại) mà ảnh chính đang trống. */
function anKhoa(k: string, ban: GiaTri): boolean {
  const cat = k.lastIndexOf(".");
  return anTheoAnh(k.slice(cat + 1), cat < 0 ? ban : layP(ban, k.slice(0, cat)));
}

/** Khoá hiện trong một nhóm: nhóm chỉ có một đối tượng (vd "muc.2", "lienHe.mangXaHoi") thì mở ra từng ô con. */
function khoaHien(n: NhomTruong, ban: GiaTri): string[] {
  const co = n.khoa.filter((k) => layP(ban, k) !== undefined);
  const dau = co[0];
  if (co.length === 1 && dau) {
    const v = layP(ban, dau);
    if (laDoiTuong(v)) return Object.keys(v).map((k) => `${dau}.${k}`).filter((k) => !anKhoa(k, ban));
  }
  return co.filter((k) => !anKhoa(k, ban));
}

const idNhom = (n: NhomTruong, i: number) => n.id ?? `phan-${i + 1}`;

/**
 * Sửa một giải pháp, chính sách hoặc thông tin chung theo nhóm: Lưu nháp, Xuất bản, Bỏ thay đổi ở đầu trang.
 * Còn chỗ chưa lưu mà bấm Xuất bản thì lưu nháp trước, rồi mở hộp xem lại chỗ đã đổi.
 */
export function SuaBanGhi({ loai, slug, giaTri, banNhap, nen, nhom, boCuc = "xep", tomTat, tabThem = [] }: Props) {
  const dangHien = banNhap ?? giaTri;
  const [ban, datBan] = useState<GiaTri>(dangHien);
  const [hoiBo, datHoiBo] = useState(false);
  const { dang, tb, datTb, chay } = useHanhDong();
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
  // Điện thoại: hàng tab vuốt ngang, tab đang chọn phải nằm trong tầm nhìn.
  useEffect(() => {
    document.getElementById(`tab-${chon}`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [chon]);
  const chonTab = (id: string) => {
    datChon(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  // Mốc của bản người dùng bắt đầu sửa: còn chỗ chưa lưu thì giữ nguyên, trừ khi chính form này vừa lưu xong.
  const mocDau = useRef(nen);
  const vuaLuu = useRef(false);
  useEffect(() => {
    if (chuaLuu && !vuaLuu.current) return;
    if (mocDau.current !== nen) vuaLuu.current = false;
    mocDau.current = nen;
  });
  const [xem, datXem] = useState(false);
  const { tranh, hop } = useTranhDe({
    layMoi: () => datBan(dangHien),
    chuY: loai === "cau-hinh" ? "Thông tin & SEO và Menu & Footer dùng chung một bản nháp: lưu đè thì mất cả chỗ sửa ở trang kia." : undefined,
  });
  const luuNhap = () =>
    tranh(async (luuDe) => {
      const kq = await luuBanNhap(loai, slug, ban as unknown as GiaiPhap | ChinhSach | CauHinhSite, luuDe ? undefined : mocDau.current);
      if (kq.ok) vuaLuu.current = true;
      return kq;
    });
  // Lưu xong máy chủ có thể tự đổi vài ô (ngày cập nhật): coi bản vừa gửi là bản cũ để bản mới của máy chủ thay vào.
  const theoMayChu = () => datPropTruoc(JSON.stringify(ban));
  const moXuatBan = () => {
    if (!chuaLuu) return datXem(true);
    chay(luuNhap, () => {
      theoMayChu();
      datXem(true);
    });
  };

  // Kiểm ngay khi gõ, đúng luật backend dùng lúc xuất bản.
  const loi = useMemo(() => (loai === "cau-hinh" ? loiTheoO(thongTinChungXuatBanSchema, ban) : {}), [loai, ban]);
  const nhac = useMemo(() => (loai === "cau-hinh" ? canhBaoThongTin(ban) : {}), [loai, ban]);
  const duongLoi = Object.keys(loi);
  /** Nhóm trên màn này chứa ô sai (undefined: ô đó sửa ở màn khác). */
  const nhomLoi = (d: string) => nhomHien.find((x) => x.khoa.some((k) => d === k || d.startsWith(`${k}.`)));
  const loiManKhac = duongLoi.filter((d) => !nhomLoi(d));
  const nhacManKhac = Object.keys(nhac).filter((d) => !nhomLoi(d));
  const toiLoi = () => {
    const x = duongLoi.map(nhomLoi).find(Boolean);
    if (x) chonTab(x.id);
    // Đợi tab vẽ xong rồi mới tìm ô.
    window.setTimeout(toiOSai, 100);
  };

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
        {n.kieu === "khung" && laDoiTuong(ban) ? <SuaKhungHinh ban={ban} goc={laDoiTuong(giaTri) ? giaTri : {}} doi={datBan} /> : null}
        {(n.kieu === "khung" ? [] : khoi).map((b, j) => {
          const vien = j > 0 ? "border-t border-line" : "";
          if (!b.mang)
            return (
              <div key={j} className={`grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2 ${vien}`}>
                {b.khoa.map((k) => (
                  <TruongDuLieu key={k} duong={k} khoa={k.split(".").pop() ?? k} v={layP(ban, k) ?? ""} goc={layP(giaTri, k)} doi={(m) => datBan(datP(ban, k, m))} />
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
              {loi[k] ? (
                <div className="px-5 pb-2">
                  <LoiO chu={loi[k]} />
                </div>
              ) : null}
              <BangLap tran duong={k} khoa={ten} v={Array.isArray(v) ? v : []} goc={layP(giaTri, k)} doi={(m) => datBan(datP(ban, k, m))} />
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

  /** Các chỗ sẽ mất khi bỏ thay đổi, gồm cả chỗ vừa gõ chưa lưu. Thông tin chung: ghi rõ chỗ đó ở màn nào. */
  const seBo = () => {
    const man = (khoa: string) => (loai !== "cau-hinh" ? "" : khoa === "menuChinh" || khoa === "chinhSach" ? "Menu & Footer › " : "Thông tin & SEO › ");
    if (!laDoiTuong(giaTri) || !laDoiTuong(ban)) return [];
    return Object.keys(ban).flatMap((k) => soSanhBanGhi({ [k]: giaTri[k] }, { [k]: ban[k] }).map((x) => `${man(k)}${x.noi}`));
  };

  // Tab thêm (vd Phòng ban) lưu riêng trong tab, không dính tới bản nháp này nên không hiện nút Lưu nháp, Xuất bản.
  const oTabThem = boCuc === "tab" && tabThem.some((t) => t.id === chon);
  const dauTrang = (
    <>
      <CanhBaoRoi khi={chuaLuu && !dang} />
      {oTabThem ? null : (
        <ThanhLuu
          tt={chuaLuu ? "chua-luu" : banNhap ? "nhap" : "da-xuat-ban"}
          dang={dang}
          soLoi={duongLoi.length}
          toiLoi={toiLoi}
          bo={banNhap || chuaLuu ? { lam: () => datHoiBo(true) } : undefined}
          luuNhap={{ lam: () => chay(luuNhap, theoMayChu), tat: !chuaLuu }}
          xuatBan={{ lam: moXuatBan, tat: !banNhap && !chuaLuu }}
        />
      )}
      {hop}
      {xem ? <HopXuatBanBanGhi loai={loai} slug={slug} giaTri={giaTri} banNhap={banNhap} nen={nen} dong={() => datXem(false)} sau={theoMayChu} /> : null}
      {hoiBo ? (
        <HopXacNhan
          tieuDe="Bỏ thay đổi?"
          nut="Bỏ thay đổi"
          nguy
          lam={async () => (banNhap ? boBanNhap(loai, slug) : { ok: true, thongBao: "Đã bỏ thay đổi." })}
          dong={() => datHoiBo(false)}
          sau={() => datBan(giaTri)}
        >
          <p>Mọi chỗ đã sửa trở về như bản đang chạy trên web. Không lấy lại được.</p>
          <DsSeBo ds={seBo()} />
          {loai === "cau-hinh" && banNhap ? <p>Thông tin &amp; SEO và Menu &amp; Footer dùng chung một bản nháp nên chỗ sửa ở cả hai trang đều bị bỏ.</p> : null}
        </HopXacNhan>
      ) : null}
    </>
  );

  // Xong thì báo nổi; lỗi (thường là ô nào sai) giữ ngay trên form tới khi bấm Đóng hoặc lưu lại.
  const thongBao = (
    <>
      {loiManKhac.length && !oTabThem ? (
        <p role="alert" className="rounded-lg bg-loi-nhat px-4 py-2.5 text-sm text-loi">
          Chưa lưu, chưa xuất bản được vì còn ô sai ở{" "}
          <Link href={nhom.some((n) => n.khoa.includes("menuChinh")) ? "/thong-tin" : "/menu"} className="font-medium underline">
            {nhom.some((n) => n.khoa.includes("menuChinh")) ? "Thông tin & SEO" : "Menu & Footer"}
          </Link>{" "}
          (chung bản nháp): {loiManKhac.map((d) => loi[d]).join(" ")}
        </p>
      ) : null}
      {nhacManKhac.length && !oTabThem ? (
        <p role="status" className="rounded-lg bg-warn-nhat px-4 py-2.5 text-sm text-warn">
          {nhacManKhac.length} chỗ ở{" "}
          <Link href="/thong-tin" className="font-medium underline">
            Thông tin &amp; SEO
          </Link>{" "}
          nên điền trước khi chạy chính thức. Vẫn xuất bản được.
        </p>
      ) : null}
      {tb ? (
    <p role="alert" className="flex items-start gap-3 rounded-lg bg-loi-nhat px-4 py-2.5 text-sm text-loi">
      <span className="min-w-0 flex-1">{tb.chu}</span>
      <button type="button" className="text-xs font-medium underline" onClick={() => datTb(null)}>
        Đóng
      </button>
    </p>
      ) : null}
    </>
  );

  if (boCuc === "tab") {
    const ds = [...nhomHien.map((x) => ({ id: x.id, ten: x.n.tab ?? x.n.ten, so: demNhom(x.khoa), sua: daSua(x.n) })), ...tabThem.map((t) => ({ id: t.id, ten: t.ten, so: t.so, sua: false }))];
    const dangChon = ds.some((t) => t.id === chon) ? chon : (ds[0]?.id ?? "");
    return (
      <div className="space-y-4">
        {dauTrang}
        <div role="tablist" aria-label="Các phần" className="cuon-manh flex gap-1 overflow-x-auto overflow-y-hidden shadow-[inset_0_-0.0625rem_0_var(--color-line)]">
          {ds.map((t) => {
            const bat = t.id === dangChon;
            return (
              <button
                key={t.id}
                id={`tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={bat}
                onClick={() => chonTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${bat ? "border-brand text-brand-chu" : "border-transparent text-ink-2 hover:text-ink"}`}
              >
                {t.ten}
                {t.so !== undefined ? (
                  <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[0.6875rem] font-semibold tabular-nums ${bat ? "bg-brand text-tren-brand" : "bg-soft text-ink-2"}`}>{t.so}</span>
                ) : null}
                {t.sua ? <span className="h-2 w-2 rounded-full bg-warn-vien" title="Có chỗ khác bản đang chạy" /> : null}
              </button>
            );
          })}
        </div>
        {thongBao}
        {nhomHien.map((x) => (
          <div key={x.id} role="tabpanel" hidden={x.id !== dangChon}>
            <LoiTheoO value={loi}>
              <NhacTheoO value={nhac}>{the(x)}</NhacTheoO>
            </LoiTheoO>
          </div>
        ))}
        {tabThem.map((t) => (
          <div key={t.id} role="tabpanel" hidden={t.id !== dangChon}>
            <TabDangMo value={t.id === dangChon}>{t.noiDung}</TabDangMo>
          </div>
        ))}
      </div>
    );
  }

  if (boCuc === "cot") {
    const dangChon = nhomHien.some((x) => x.id === chon) ? chon : (nhomHien[0]?.id ?? "");
    const hien = nhomHien.find((x) => x.id === dangChon);
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        {dauTrang}
        {/* Mobile: aside tan vào lưới (contents) để tóm tắt xuống dưới phần đang sửa. */}
        <aside className="contents lg:sticky lg:top-20 lg:block lg:space-y-4">
          <nav aria-label="Các phần" className={`${THE} cuon-manh flex min-w-0 gap-1 overflow-x-auto overflow-y-hidden p-2 lg:block`}>
            <p className="hidden px-3 pt-2 pb-1.5 text-[0.6875rem] font-semibold tracking-wide text-ink-3 uppercase lg:block">Các phần</p>
            {nhomHien.map((x) => {
              const bat = x.id === dangChon;
              const so = demNhom(x.khoa);
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-current={bat ? "true" : undefined}
                  onClick={() => chonTab(x.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm whitespace-nowrap transition lg:w-full ${bat ? "bg-brand-nhat font-medium text-brand-chu" : "text-ink-2 hover:bg-soft hover:text-ink"}`}
                >
                  <span className="min-w-0 flex-1 truncate">{x.n.tab ?? x.n.ten}</span>
                  {daSua(x.n) ? <span className="h-2 w-2 shrink-0 rounded-full bg-warn-vien" title="Đã sửa" /> : null}
                  {so !== undefined ? <span className="text-xs text-ink-3 tabular-nums">{so}</span> : null}
                </button>
              );
            })}
          </nav>
          <div className="order-last lg:order-none">{tomTat}</div>
        </aside>
        <div className="min-w-0 space-y-4">
          {thongBao}
          <LoiTheoO value={loi}>
            <NhacTheoO value={nhac}>{hien ? the(hien) : null}</NhacTheoO>
          </LoiTheoO>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {dauTrang}
      {thongBao}
      <LoiTheoO value={loi}>
        <NhacTheoO value={nhac}>{nhomHien.map((x) => the(x))}</NhacTheoO>
      </LoiTheoO>
    </div>
  );
}
