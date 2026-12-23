import Link from "next/link";
import { Fragment } from "react";
import { chu } from "@/lib/chu";

/** Tách `[[tạm]]`, `{slug|chữ}` và `{#khối|chữ}` ra khỏi chữ thường. */
const KY_HIEU = /(\[\[.+?\]\]|\{#?[a-z0-9-]+\|.+?\})/g;

/**
 * Chữ của trang chính sách (ký hiệu: xem packages/shared/src/types/chinh-sach.ts):
 * `[[...]]` là số liệu tạm chờ chốt, tô vàng cho dễ thấy (`toi`: trên nền đậm thì gạch chân vàng); `{slug|chữ}` là link trang khác, `{#lien-he|chữ}` là link tới khối cùng trang.
 */
export function ChuChinhSach({ chu: noiDung, toi = false }: { chu: string; toi?: boolean }) {
  return noiDung.split(KY_HIEU).map((doan, i) => {
    if (doan.startsWith("[[")) {
      return (
        <mark
          key={i}
          title={chu("Thông tin tạm, chờ chốt")}
          className={
            toi
              ? "bg-transparent text-inherit underline decoration-highlight decoration-dashed decoration-[0.125rem] underline-offset-[0.28em]"
              : "rounded-md bg-highlight-nhat box-decoration-clone px-[0.18em] py-[0.05em] text-inherit shadow-[inset_0_-0.0625rem_0_var(--color-highlight-dam)] print:bg-transparent print:shadow-none"
          }
        >
          {doan.slice(2, -2)}
        </mark>
      );
    }
    if (doan.startsWith("{")) {
      const [slug = "", nhan = ""] = doan.slice(1, -1).split("|");
      return (
        <Link key={i} href={slug.startsWith("#") ? slug : `/${slug}`} className="font-medium text-brand underline decoration-brand-vien underline-offset-4 hover:decoration-brand">
          {nhan}
        </Link>
      );
    }
    return <Fragment key={i}>{doan}</Fragment>;
  });
}

/** Bỏ ký hiệu, chỉ lấy chữ (cho aria-label). */
export const boKyHieu = (noiDung: string): string => noiDung.replace(/\[\[(.+?)\]\]/g, "$1").replace(/\{#?[a-z0-9-]+\|(.+?)\}/g, "$1");
