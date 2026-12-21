import { Fragment } from "react";

/** Xem trước chữ như trên web: **chữ** tô xanh, [[chữ]] tô vàng (chờ chốt). */
export function SoiChu({ chu }: { chu: string }) {
  const phan = chu.split(/(\*\*.+?\*\*|\[\[.+?\]\])/g);
  return (
    <>
      {phan.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") && p.length > 4 ? (
          <b key={i} className="font-semibold text-brand-chu">
            {p.slice(2, -2)}
          </b>
        ) : p.startsWith("[[") && p.endsWith("]]") ? (
          <mark key={i} className="rounded bg-warn-nhat px-0.5 text-warn">
            {p.slice(2, -2)}
          </mark>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

export const coDinhDang = (chu: string) => /\*\*|\[\[/.test(chu);
