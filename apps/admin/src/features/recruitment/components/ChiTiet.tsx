import { THE } from "@/components/common/ui";

/*
 * Mảnh dùng chung của các màn Tuyển dụng, theo màn chi tiết Đề xuất của ERP Long Đỗ (ảnh 04-de-xuat/04-chi-tiet):
 * thẻ có đầu thẻ (icon + tiêu đề, kẻ dưới), dòng thông tin nhãn trái giá trị phải, lịch sử dạng chấm.
 * Tệp này không có "use client" để cả trang máy chủ lẫn form trình duyệt cùng dùng được.
 */

export const HINH_THUC = { "toan-thoi-gian": "Toàn thời gian", "ban-thoi-gian": "Bán thời gian", "thuc-tap": "Thực tập" } as const;

/** Ngày kiểu 31/01/2027 (như cột Ngày ĐX ở ERP). Ngày trơn "2027-01-31" cũng đọc được. */
export const ngayNgan = (d: string | Date) => new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(d));

/** Nét vẽ icon riêng của nhóm Tuyển dụng (bộ icon chung chưa có). */
const NET = {
  "ho-so": "M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z",
  nguoi: "M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z",
  lich: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5",
  "xu-ly": "M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  "lich-su": "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  tin: "M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z",
  "thu-gioi-thieu": "M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75",
} as const;

export type TenNet = keyof typeof NET;

export function IconTd({ ten, className = "h-4 w-4" }: { ten: TenNet; className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={NET[ten]} />
    </svg>
  );
}

/** Thẻ có đầu thẻ: icon chàm + tiêu đề (+ số mờ) bên trái, `phai` bên phải; thân có lề `than` (mặc định p-5). */
export function TheMuc({ icon, ten, dem, phai, than = "p-5", children, chan }: { icon: TenNet; ten: string; dem?: number; phai?: React.ReactNode; than?: string; children: React.ReactNode; chan?: React.ReactNode }) {
  return (
    <section className={`${THE} overflow-hidden`}>
      <header className="flex items-center gap-2 border-b border-line px-5 py-3.5">
        <IconTd ten={icon} className="h-4 w-4 text-brand-chu" />
        <h2 className="text-sm font-semibold text-ink">
          {ten}
          {dem !== undefined ? <span className="ml-1 font-normal text-ink-3 tabular-nums">({dem})</span> : null}
        </h2>
        {phai ? <div className="ml-auto flex items-center gap-2">{phai}</div> : null}
      </header>
      <div className={than}>{children}</div>
      {chan ? <div className="border-t border-line bg-soft/40 px-5 py-3">{chan}</div> : null}
    </section>
  );
}

/** Danh sách dòng thông tin (thẻ dl). */
export function DsThongTin({ children }: { children: React.ReactNode }) {
  return <dl className="divide-y divide-line-nhat">{children}</dl>;
}

/** Một dòng thông tin: nhãn trái, giá trị phải (như cột "Thông tin đề xuất" ở ERP). */
export function DongTT({ nhan, children }: { nhan: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <dt className="shrink-0 text-ink-3">{nhan}</dt>
      <dd className="min-w-0 text-right font-medium break-words text-ink">{children}</dd>
    </div>
  );
}

/** Tiêu đề nhỏ trong một thẻ (như "Tài liệu đính kèm (0)" ở ERP). */
export function TieuDeNho({ ten, dem }: { ten: string; dem?: number }) {
  return (
    <h3 className="text-sm font-semibold text-ink">
      {ten}
      {dem !== undefined ? <span className="ml-1 font-normal text-ink-3 tabular-nums">({dem})</span> : null}
    </h3>
  );
}

/** Viên nhỏ có chấm màu (như cột Ưu tiên "● Cao" ở ERP). */
export function VienCham({ chu, mau }: { chu: string; mau: "loi" | "warn" }) {
  const cls = mau === "loi" ? "bg-loi-nhat text-loi" : "bg-warn-nhat text-warn";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold whitespace-nowrap ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {chu}
    </span>
  );
}
