import { Fragment, type ReactNode } from "react";
import { mauChu, type BienChu } from "@kiosk-ai/shared/utils";

/**
 * Chữ trên web, sửa được ở trang quản trị (Nội dung web). Viết chữ gốc ngay trong code, bọc bằng:
 * - `chu("...")`: chuỗi (thuộc tính alt, aria-label, placeholder, title, metadata, chữ trong dữ liệu).
 * - `chuNoi("...")`: chữ có định dạng trong JSX: `**chữ**` tô màu (span `text-brand`), "\n" xuống dòng, `{tên}` điền giá trị (chữ hoặc phần tử).
 * Chữ gốc phải đúng như lúc kê (apps/api/data/noi-dung-web.json, cột goc của web_chu): đó là khoá để tra chữ đã sửa.
 * Xem docs/CHU-WEB.md.
 */
export { chu } from "@kiosk-ai/shared/utils";

/** Một đoạn chữ thường: thay {tên}, "\n" thành <br>. */
function dien(doan: string, bien: BienChu<ReactNode> | undefined, khoa: string): ReactNode[] {
  return doan.split(/(\{[^{}]*\}|\n)/g).map((p, i) => {
    if (p === "\n") return <br key={`${khoa}-${i}`} />;
    const m = /^\{([^{}]*)\}$/.exec(p);
    if (m && bien && (m[1] ?? "") in bien) return <Fragment key={`${khoa}-${i}`}>{bien[m[1] ?? ""]}</Fragment>;
    return p;
  });
}

export function chuNoi(goc: string, bien?: BienChu<ReactNode>, lopNoi = "text-brand"): ReactNode {
  const phan = mauChu(goc).split("**");
  return (
    <>
      {phan.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} className={lopNoi}>
            {dien(p, bien, `n${i}`)}
          </span>
        ) : (
          <Fragment key={i}>{dien(p, bien, `t${i}`)}</Fragment>
        ),
      )}
    </>
  );
}
