import type { ReactNode } from "react";
import type { ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { dinhDangLuong, dinhDangNgay } from "@kiosk-ai/shared/utils";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { layTenHinhThuc } from "./hinh-thuc";

type KhoaThongTin = "luong" | "diaDiem" | "kinhNghiem" | "hinhThuc" | "nganh" | "hanNop";

/** Biểu tượng hai lớp trắng trên nền xanh: lớp mờ là thân, lớp đặc là điểm nhấn. */
const HINH: Record<KhoaThongTin, ReactNode> = {
  luong: (
    <>
      <path d="M8.8 2.8h6.4L13.6 6h-3.2z" />
      <path d="M10.2 7h3.6c3.3 2.3 5.2 5.5 5.2 8.6 0 3.6-2.5 5.6-7 5.600s-7-2-7-5.600C5 12.5 6.9 9.3 10.2 7z" />
      <path
        d="M14 12.600c-.3-.8-1-1.2-2-1.2-1.2 0-2 .6-2 1.5 0 2.2 4.1 1 4.1 3.2 0 .9-.8 1.5-2.1 1.5-1.1 0-1.9-.4-2.2-1.300M12 10.300v8.4"
        className="fill-none stroke-brand stroke-[1.3] [stroke-linecap:round]"
      />
    </>
  ),
  diaDiem: (
    <>
      <path opacity={0.6} d="M12 2.500c-4 0-7.2 3-7.2 7 0 5 7.2 12 7.2 12s7.2-7 7.2-12c0-4-3.2-7-7.2-7z" />
      <circle cx="12" cy="9.5" r="2.9" />
    </>
  ),
  kinhNghiem: (
    <>
      <path opacity={0.6} d="M7.2 4.500h9.600c0 3.6-1.5 5.7-3.7 7.5 2.2 1.8 3.7 3.9 3.7 7.500H7.200c0-3.6 1.5-5.7 3.7-7.5-2.2-1.8-3.7-3.9-3.7-7.500z" />
      <rect x="5.5" y="2.5" width="13" height="2.8" rx="1.4" />
      <rect x="5.5" y="18.7" width="13" height="2.8" rx="1.4" />
      <path d="M9.2 8h5.600c-.6 1.3-1.6 2.3-2.8 3.2-1.2-.9-2.2-1.9-2.8-3.200zM12 14.600c1.5.9 2.5 1.8 2.9 2.900H9.100c.4-1.1 1.4-2 2.9-2.900z" />
    </>
  ),
  hinhThuc: (
    <>
      <path d="M8.5 7.500V5.800c0-.9.7-1.6 1.6-1.600h3.800c.9 0 1.6.7 1.6 1.600v1.7" className="fill-none stroke-current stroke-[1.8]" />
      <rect opacity={0.6} x="3" y="7.5" width="18" height="12.5" rx="2.2" />
      <path d="M3 12.200h7v-.7h4v.7h7v2h-7v.9h-4v-.9H3z" />
    </>
  ),
  nganh: (
    <>
      <path opacity={0.6} d="M4.5 11.2 12 15l7.5-3.800L21.5 12.5 12 17.5 2.5 12.500zM4.5 15.2 12 19l7.5-3.8 2 1.300L12 21.500l-9.5-5z" />
      <path d="M12 3l9.5 5L12 13 2.5 8z" />
    </>
  ),
  hanNop: (
    <>
      <rect opacity={0.6} x="3.5" y="5" width="17" height="15.5" rx="2.2" />
      <path d="M3.5 7.200c0-1.2 1-2.2 2.2-2.200h12.600c1.2 0 2.2 1 2.2 2.200v2.300h-17zM7 2.800h2v3.700H7zM15 2.800h2v3.700h-2zM11 12h5.200v4.700H11z" />
    </>
  ),
};

/** Các dòng thông tin của một vị trí, theo thứ tự `khoa` truyền vào; dòng chưa có giá trị thì bỏ. */
export function thongTinViTri(v: ViTriTuyenDung, khoa: KhoaThongTin[]) {
  const tatCa: Record<KhoaThongTin, { nhan: string; giaTri: string }> = {
    luong: { nhan: chu("Thu nhập"), giaTri: dinhDangLuong(v.luong) },
    diaDiem: { nhan: chu("Khu vực"), giaTri: v.diaDiem },
    kinhNghiem: { nhan: chu("Kinh nghiệm"), giaTri: v.kinhNghiem },
    hinhThuc: { nhan: chu("Hình thức"), giaTri: layTenHinhThuc()[v.hinhThuc] },
    nganh: { nhan: chu("Ngành nghề"), giaTri: v.phongBan },
    hanNop: { nhan: chu("Hạn nộp"), giaTri: dinhDangNgay(v.hanNop) },
  };
  return khoa.map((k) => ({ khoa: k, ...tatCa[k] })).filter((t) => t.giaTri);
}

interface DsThongTinProps {
  ds: ReturnType<typeof thongTinViTri>;
  /** "to": dải đầu trang chi tiết. */
  co?: "thuong" | "to";
  /** Lưới của danh sách, vd "grid-cols-2 sm:grid-cols-3". */
  className?: string;
}

/** Danh sách thông tin: biểu tượng tròn, nhãn nhỏ ở trên, giá trị đậm ở dưới. */
export function DsThongTin({ ds, co = "thuong", className }: DsThongTinProps) {
  return (
    <dl className={cn("grid gap-x-3 gap-y-4", className)}>
      {ds.map((t) => (
        <div key={t.khoa} className={cn("grid grid-cols-[auto_minmax(0,1fr)] items-center", co === "to" ? "gap-x-2.5 sm:gap-x-3.5" : "gap-x-3.5")}>
          <span
            aria-hidden="true"
            className={cn(
              "row-span-2 grid place-items-center rounded-full bg-brand text-white",
              co === "to" ? "size-10 sm:size-14" : "size-11",
            )}
          >
            <svg viewBox="0 0 24 24" className={cn("fill-current", co === "to" ? "size-5 sm:size-7" : "size-5.5")}>
              {HINH[t.khoa]}
            </svg>
          </span>
          <dt className={cn("self-end leading-snug text-txt", co === "to" ? "text-[0.8125rem] sm:text-[0.9375rem]" : "text-[0.8125rem]")}>{t.nhan}</dt>
          <dd className={cn("self-start leading-snug font-semibold", co === "to" ? "text-sm sm:text-lg" : "text-[0.9375rem]")}>
            {t.giaTri}
          </dd>
        </div>
      ))}
    </dl>
  );
}
