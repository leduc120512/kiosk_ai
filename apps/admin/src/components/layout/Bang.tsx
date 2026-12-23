import Link from "@/components/common/Link";
import { BieuTuong } from "./bieu-tuong";
import { qt } from "@/lib/duong-goc";

/*
 * KHUNG DANH SÁCH theo màn Đề xuất của ERP Long Đỗ (ảnh ANH-DEMO-DEVELOP/04-de-xuat):
 * - Hàng công cụ: ô tìm bên trái, nút lọc, nút thao tác bên phải (nút chính "Thêm" nằm ở đây).
 * - Một thẻ trắng chứa bảng, chiếm hết chiều ngang; đầu cột chữ nhỏ in hoa; dòng kẻ ngang mờ, không vạch dọc.
 * - Chân thẻ: "Hiển thị N đơn vị" bên trái, nút số trang bên phải.
 * Mọi màn danh sách dùng các mảnh ở đây, không tự dựng bảng riêng.
 */

/** Ô đầu cột. */
export const TH = "px-4 py-3 text-left text-[0.6875rem] font-semibold tracking-wide whitespace-nowrap text-ink-3 uppercase";
/** Ô dữ liệu. */
export const TD = "px-4 py-3 align-middle";
/** Cột phụ: ẩn ở điện thoại để bảng vừa màn, không phải kéo ngang (khai cùng số cột ở `anMobile` của Bang). */
export const COT_PHU = "hidden sm:table-cell";
/** Dòng bảng: kẻ ngang mờ, rê chuột hơi tối. */
export const DONG = "border-b border-line-nhat last:border-0 transition-colors hover:bg-soft/70";
/** Nút nhỏ có viền trong hàng công cụ (Báo cáo, Tải xuống...). */
export const NUT_CONG_CU =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-the px-3 text-sm font-medium text-ink transition hover:bg-soft disabled:opacity-40";

/** Hàng công cụ trên bảng: trái là tìm, lọc; phải là các nút. */
export function ThanhCongCu({ children, phai }: { children?: React.ReactNode; phai?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {children}
      {phai ? <div className="ml-auto flex flex-wrap items-center gap-2">{phai}</div> : null}
    </div>
  );
}

/** Ô tìm có kính lúp (form GET, giữ các tham số lọc khác). */
export function OTimCongCu({ ten = "q", giaTri, goiY, giu, action, rong = "sm:w-80" }: { ten?: string; giaTri: string; goiY: string; giu?: Record<string, string>; action?: string; rong?: string }) {
  return (
    <form role="search" action={action ? qt(action) : undefined} className={`relative w-full ${rong}`}>
      {Object.entries(giu ?? {}).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <label className="sr-only" htmlFor={`tim-${ten}`}>
        {goiY}
      </label>
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3">
        <BieuTuong ten="tim" />
      </span>
      <input
        id={`tim-${ten}`}
        name={ten}
        type="search"
        defaultValue={giaTri}
        placeholder={goiY}
        className="h-9 w-full rounded-lg border border-line bg-the pr-3 pl-9 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
      />
    </form>
  );
}

/** Thẻ chứa bảng. `dau`: đầu thẻ (tiêu đề, ô tìm, nút); `chan`: chân thẻ (tổng, phân trang). `dinh`: trong thẻ có phần dính khi cuộn (không kéo ngang được nữa). */
export function TheBang({ dau, chan, dinh = false, children }: { dau?: React.ReactNode; chan?: React.ReactNode; dinh?: boolean; children: React.ReactNode }) {
  return (
    <div className={`${dinh ? "overflow-clip" : "overflow-hidden"} rounded-xl bg-the shadow-the`}>
      {dau ? <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">{dau}</div> : null}
      {dinh ? children : <div className="cuon-manh overflow-x-auto">{children}</div>}
      {chan ? <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-3 text-sm text-ink-2">{chan}</div> : null}
    </div>
  );
}

/** Tiêu đề trong đầu thẻ (như "Loại đề xuất" + dòng mô tả ở ERP). */
export function TieuDeThe({ ten, mo }: { ten: React.ReactNode; mo?: React.ReactNode }) {
  return (
    <div className="min-w-0 grow basis-full sm:basis-0">
      <h2 className="font-semibold text-ink">{ten}</h2>
      {mo ? <p className="mt-0.5 text-xs text-ink-3">{mo}</p> : null}
    </div>
  );
}

/** Bảng: đầu cột từ danh sách tên; ô trống thì hiện câu báo ở giữa. `anMobile`: số thứ tự các cột phụ ẩn ở điện thoại. */
export function Bang({ cot, children, trong, canPhai = [], anMobile = [] }: { cot: string[]; children: React.ReactNode; trong?: React.ReactNode; canPhai?: number[]; anMobile?: number[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-line">
          {cot.map((c, i) => (
            <th key={i} scope="col" className={`${TH} ${canPhai.includes(i) ? "text-right" : ""} ${anMobile.includes(i) ? COT_PHU : ""}`}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {children}
        {trong ? (
          <tr>
            <td colSpan={cot.length} className="px-4 py-14 text-center text-sm text-ink-3">
              {trong}
            </td>
          </tr>
        ) : null}
      </tbody>
    </table>
  );
}

export interface MucTab {
  khoa: string;
  ten: string;
  so?: number;
  href: string;
}

/** Tab gạch chân có số đếm (số của tab đang chọn nền chàm, như ERP). */
export function TabDem({ ds, dangChon, nhan }: { ds: MucTab[]; dangChon: string; nhan: string }) {
  return (
    <nav aria-label={nhan} className="cuon-manh mb-4 flex gap-1 overflow-x-auto overflow-y-hidden shadow-[inset_0_-0.0625rem_0_var(--color-line)]">
      {ds.map((t) => {
        const bat = t.khoa === dangChon;
        return (
          <Link
            key={t.khoa || "tat-ca"}
            href={t.href}
            aria-current={bat ? "page" : undefined}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${bat ? "border-brand text-brand-chu [scroll-initial-target:nearest]" : "border-transparent text-ink-2 hover:text-ink"}`}
          >
            {t.ten}
            {t.so !== undefined ? (
              <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[0.6875rem] font-semibold tabular-nums ${bat ? "bg-brand text-tren-brand" : "bg-soft text-ink-3"}`}>{t.so}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

/** Viên lọc nhỏ (lọc phụ trong một tab, ví dụ trạng thái). */
export function VienLoc({ ds, dangChon }: { ds: MucTab[]; dangChon: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ds.map((x) => {
        const bat = x.khoa === dangChon;
        return (
          <Link
            key={x.khoa || "tat-ca"}
            href={x.href}
            aria-current={bat ? "true" : undefined}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${bat ? "border-brand-vien bg-brand-nhat text-brand-chu" : "border-line bg-the text-ink-2 hover:bg-soft"}`}
          >
            {x.ten}
            {x.so !== undefined ? <span className="tabular-nums opacity-70">{x.so}</span> : null}
          </Link>
        );
      })}
    </div>
  );
}

/** Các số trang cần hiện: đầu, cuối, quanh trang đang xem; chỗ bỏ qua là 0. */
function soCanHien(trang: number, soTrang: number): number[] {
  const giu = new Set([1, soTrang, trang - 1, trang, trang + 1].filter((n) => n >= 1 && n <= soTrang));
  const ds = [...giu].sort((a, b) => a - b);
  const kq: number[] = [];
  ds.forEach((n, i) => {
    if (i && n - (ds[i - 1] ?? n) > 1) kq.push(0);
    kq.push(n);
  });
  return kq;
}

/** Chân bảng: "Hiển thị ... đơn vị" và nút số trang (link GET). */
export function ChanBang({ tong, trang, moiTrang, donVi, href, them }: { tong: number; trang: number; moiTrang: number; donVi: string; href: (trang: number) => string; them?: React.ReactNode }) {
  const soTrang = Math.max(1, Math.ceil(tong / moiTrang));
  const tu = tong ? (trang - 1) * moiTrang + 1 : 0;
  const den = Math.min(tong, trang * moiTrang);
  const o = "grid h-8 min-w-8 place-items-center rounded-lg border px-2 text-xs font-medium tabular-nums transition";
  return (
    <>
      <span>
        Hiển thị {soTrang > 1 ? `${tu}-${den} / ` : ""}
        <b className="font-semibold text-ink tabular-nums">{tong}</b> {donVi}
      </span>
      {them}
      {soTrang > 1 ? (
        <nav aria-label="Phân trang" className="ml-auto flex items-center gap-1">
          {trang > 1 ? (
            <Link href={href(trang - 1)} className={`${o} border-line bg-the text-ink-2 hover:bg-soft`} aria-label="Trang trước">
              <BieuTuong ten="trai" className="h-3.5 w-3.5" />
            </Link>
          ) : null}
          {soCanHien(trang, soTrang).map((n, i) =>
            n === 0 ? (
              <span key={`g${i}`} className="px-1 text-ink-3">
                …
              </span>
            ) : (
              <Link key={n} href={href(n)} aria-current={n === trang ? "page" : undefined} className={`${o} ${n === trang ? "border-brand bg-brand text-tren-brand" : "border-line bg-the text-ink-2 hover:bg-soft"}`}>
                {n}
              </Link>
            ),
          )}
          {trang < soTrang ? (
            <Link href={href(trang + 1)} className={`${o} border-line bg-the text-ink-2 hover:bg-soft`} aria-label="Trang sau">
              <BieuTuong ten="phai" className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}

/** Dòng giải thích ngắn đầu trang (như câu mô tả ở màn Thiết lập danh mục của ERP). */
export function MoTaTrang({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 text-sm text-ink-2">{children}</p>;
}
