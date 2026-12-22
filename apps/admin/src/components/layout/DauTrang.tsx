import Link from "next/link";
import { soDem } from "@/features/dashboard/queries";
import { BieuTuong } from "./bieu-tuong";
import { NutGiaoDien } from "./NutGiaoDien";
import { NutThuCot } from "./NutThuCot";

interface Props {
  /** Chữ cuối của đường dẫn "Quản lý website / ...". */
  muc: string;
  /** Link của mục (bấm vào chữ mục). */
  hrefMuc?: string;
  /** Tiêu đề trang (h1). */
  tieuDe: React.ReactNode;
  /** Số đếm mờ sau tiêu đề, như "40 đề xuất" ở ERP. */
  dem?: React.ReactNode;
  /** Trang chi tiết: link nút quay lại (mũi tên trái trước nút thu cột). */
  veLai?: string;
  /** Nút thao tác bên phải. */
  hanhDong?: React.ReactNode;
}

/** Đầu trang dính trên cùng theo ERP Long Đỗ: nút thu cột, đường dẫn, tiêu đề, nút thao tác, sáng tối, chuông. */
export async function DauTrang({ muc, hrefMuc, tieuDe, dem, veLai, hanhDong }: Props) {
  // Số yêu cầu khách mới cho chuông. Lỗi kết nối thì thôi, trang tự báo.
  const soMoi = await soDem()
    .then((s) => s.yeuCauMoi)
    .catch(() => 0);
  return (
    <header className="sticky top-0 z-20 flex min-h-16 shrink-0 flex-wrap items-center gap-3 border-b border-line bg-the px-4 py-2 sm:px-6">
      {veLai ? (
        <Link href={veLai} aria-label="Quay lại" className="grid h-9 w-9 place-items-center rounded-lg text-ink-2 transition hover:bg-soft hover:text-ink">
          <BieuTuong ten="trai" className="h-5 w-5" />
        </Link>
      ) : null}
      <NutThuCot />
      <div className="min-w-0 flex-1">
        <nav aria-label="Đường dẫn" className="text-xs leading-tight text-ink-3">
          <Link href="/" className="hover:text-brand-chu">
            Quản lý website
          </Link>
          <span className="mx-1">/</span>
          {hrefMuc ? (
            <Link href={hrefMuc} className="font-medium text-ink-2 hover:text-brand-chu">
              {muc}
            </Link>
          ) : (
            <span className="font-medium text-ink-2">{muc}</span>
          )}
        </nav>
        <h1 className="mt-0.5 truncate text-xl leading-tight font-semibold tracking-tight">
          {tieuDe}
          {dem !== undefined ? <span className="ml-2 text-sm font-normal tracking-normal text-ink-3">· {dem}</span> : null}
        </h1>
      </div>
      {/* Điện thoại: sáng tối, chuông đứng cùng hàng tiêu đề; nút thao tác xuống hàng dưới, sát phải (hàng trống thì không chiếm chỗ). */}
      <div className="flex shrink-0 items-center gap-2 sm:order-2">
        <NutGiaoDien />
        <Link href="/lien-he" title="Yêu cầu khách mới" aria-label={`Thông báo: ${soMoi} yêu cầu khách mới`} className="relative grid h-9 w-9 place-items-center rounded-lg text-ink-3 transition hover:bg-soft hover:text-ink">
          <BieuTuong ten="chuong" className="h-5 w-5" />
          {soMoi ? <span className="absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-loi px-1 text-[0.625rem] font-bold text-tren-brand">{soMoi > 9 ? "9+" : soMoi}</span> : null}
        </Link>
      </div>
      <div className="flex w-full flex-wrap items-center justify-end gap-2 has-[>#hanh-dong-trang:only-child:empty]:hidden sm:order-1 sm:w-auto">
        {hanhDong}
        <div id="hanh-dong-trang" className="flex flex-wrap items-center justify-end gap-2 empty:hidden" />
      </div>
    </header>
  );
}

/** Thân trang dưới đầu trang: mặc định rộng hết (như ERP); trang đọc dài mới truyền `rong`. */
export function ThanTrang({ children, rong = "" }: { children: React.ReactNode; rong?: string }) {
  return <div className={`p-4 sm:p-6 ${rong}`}>{children}</div>;
}
