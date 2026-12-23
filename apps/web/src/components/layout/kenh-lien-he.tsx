import type { ReactNode } from "react";
import { layLienHe } from "@kiosk-ai/shared/utils";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

export const IconDienThoai = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 fill-current", className)}>
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
  </svg>
);
export const IconMessenger = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 fill-current", className)}>
    <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.2 5.42 3.15 7.16.16.15.26.35.27.57l.05 1.78a.8.8 0 0 0 1.12.71l1.99-.88a.8.8 0 0 1 .53-.04c.91.25 1.88.39 2.89.39 5.64 0 10-4.13 10-9.7S17.64 2 12 2zm6 7.46-2.94 4.66a1.5 1.5 0 0 1-2.17.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.16 2.4c-.42.32-.97-.18-.69-.63l2.94-4.66a1.5 1.5 0 0 1 2.17-.4l2.34 1.75a.6.6 0 0 0 .72 0l3.16-2.4c.42-.32.97.18.69.63z" />
  </svg>
);
export const IconZalo = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn("text-[0.8125rem] font-bold tracking-tight", className)}>
    Zalo
  </span>
);
export const IconLich = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={cn("size-6 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]", className)}
  >
    <rect x="3.5" y="5" width="17" height="15" rx="3" />
    <path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
  </svg>
);
/** Tai nghe: biểu tượng cố định của nút Liên hệ. */
export const IconTaiNghe = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={cn("size-6 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]", className)}
  >
    <path d="M4 14v-2a8 8 0 0 1 16 0v2M20 16.5v.5a3 3 0 0 1-3 3h-3" />
    <rect x="3" y="13" width="4" height="6" rx="1.75" />
    <rect x="17" y="13" width="4" height="6" rx="1.75" />
  </svg>
);
/** Ba tia sáng: biểu tượng nút Trợ lý Kiosk AI. */
export const IconAI = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 fill-current", className)}>
    <path d="M10 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z" />
    <path d="M18 13c.3 1.7 1.3 2.7 3 3-1.7.3-2.7 1.3-3 3-.3-1.7-1.3-2.7-3-3 1.7-.3 2.7-1.3 3-3z" />
    <path d="M18.5 2.5c.2 1.1.9 1.8 2 2-1.1.2-1.8.9-2 2-.2-1.1-.9-1.8-2-2 1.1-.2 1.8-.9 2-2z" />
  </svg>
);

export interface KenhLienHe {
  nhan: string;
  /** Không có (Đặt lịch tư vấn) thì bấm mở popup liên hệ. */
  href?: string;
  /** Màu nút tròn của kênh. */
  mauNen: string;
  /** Biểu tượng, nhận class để đổi cỡ. */
  icon: (className?: string) => ReactNode;
  /** Class thêm cho biểu tượng ở nút tròn lớn (cụm liên hệ nổi). */
  lopIcon?: string;
  /** Class cỡ biểu tượng ở nút nhỏ (chân khung trợ lý). */
  lopIconNho: string;
}

/**
 * Các kênh liên hệ nhanh (nút nổi, khung trợ lý). Kênh chưa có số, trang thì không có trong danh sách;
 * "Đặt lịch tư vấn" luôn có, bấm mở popup liên hệ.
 * Là hàm, gọi lúc dựng: chữ và thông tin liên hệ sửa được ở quản trị.
 */
export function layDsKenh(): KenhLienHe[] {
  const { hotline, zalo, messenger } = layLienHe();
  const ds: KenhLienHe[] = [
    { nhan: chu("Đặt lịch tư vấn"), mauNen: "bg-highlight-dam text-ink shadow-highlight-dam/40", icon: (c) => <IconLich className={c} />, lopIconNho: "size-4" },
  ];
  if (hotline)
    ds.push({
      nhan: chu("Gọi {hotline}", { hotline }),
      href: `tel:${hotline.replace(/[^\d+]/g, "")}`,
      mauNen: "bg-thanh-cong-dam text-white shadow-thanh-cong-dam/40",
      icon: (c) => <IconDienThoai className={c} />,
      lopIcon: "animate-lac",
      lopIconNho: "size-4",
    });
  if (zalo)
    ds.push({
      nhan: chu("Chat Zalo"),
      href: `https://zalo.me/${zalo.replace(/\D/g, "")}`,
      mauNen: "bg-zalo text-white shadow-zalo/40",
      icon: (c) => <IconZalo className={c} />,
      lopIconNho: "text-[0.5625rem]",
    });
  if (messenger)
    ds.push({
      nhan: chu("Chat Messenger"),
      href: `https://m.me/${messenger}`,
      mauNen: "bg-linear-to-br from-messenger to-brand text-white shadow-messenger/40",
      icon: (c) => <IconMessenger className={c} />,
      lopIconNho: "size-4",
    });
  return ds;
}
