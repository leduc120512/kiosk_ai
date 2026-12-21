"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { khiBamLinkLoc } from "@/lib/ghi-link";
import { LOP_LINK_MENU, LinkMenu } from "./LinkMenu";

/** Chờ một chút rồi mới mở, đổi, đóng (ms): lướt chuột ngang qua không bật bảng, đi chéo xuống bảng không nhảy sang mục bên cạnh. */
const CHO_MO = 70;
const CHO_DOI = 110;
const CHO_DONG = 160;

const NguCanhBang = createContext<{ daMo: boolean; dong: () => void }>({ daMo: false, dong: () => {} });

export interface MucNgang {
  nhan: string;
  duongDan?: string;
  /** Đường dẫn các trang con không nằm dưới `duongDan`, để gạch chân mục này khi đang xem (vd các trang chính sách). */
  trangCon?: string[];
  /** Nội dung bảng đổ xuống, render ở server. */
  bang?: ReactNode;
}

/**
 * Menu ngang ở header (web). Mục có bảng: rê chuột là đổ xuống; bàn phím, màn cảm ứng thì bấm mũi tên cạnh chữ.
 * Bấm chữ vẫn vào trang như cũ. Đóng khi rời chuột, bấm ra ngoài, Esc, hoặc đã chọn một dòng.
 */
export function MenuNgang({ ds, className }: { ds: MucNgang[]; className?: string }) {
  const goc = useId();
  const hienTai = usePathname();
  const [mo, datMo] = useState<number | null>(null);
  // Bảng đã mở lần nào chưa: chưa mở thì link bên trong không tải sẵn trang (hơn 20 link, trang nào cũng có header).
  const [daMo, datDaMo] = useState(false);
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  const vo = useRef<HTMLElement>(null);

  const dat = (i: number | null) => {
    clearTimeout(hen.current);
    datMo(i);
    if (i !== null) datDaMo(true);
  };
  const datSau = (i: number | null, cho: number) => {
    clearTimeout(hen.current);
    hen.current = setTimeout(() => dat(i), cho);
  };
  const dong = () => dat(null);

  useEffect(() => () => clearTimeout(hen.current), []);

  useEffect(() => {
    if (mo === null) return;
    const bamNgoai = (e: globalThis.PointerEvent) => {
      if (e.target instanceof Node && !vo.current?.contains(e.target)) datMo(null);
    };
    document.addEventListener("pointerdown", bamNgoai);
    return () => document.removeEventListener("pointerdown", bamNgoai);
  }, [mo]);

  const chuot = (e: PointerEvent, viec: () => void) => {
    if (e.pointerType === "mouse") viec();
  };
  const phim = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key !== "Escape" || mo === null) return;
    e.stopPropagation();
    dong();
    e.currentTarget.querySelector<HTMLElement>("[aria-expanded]")?.focus();
  };

  return (
    <nav ref={vo} aria-label={chu("Menu chính")} className={className}>
      <ul className="flex h-full gap-[inherit]">
        {ds.map((m, i) => {
          const dangMo = mo === i;
          if (!m.bang) {
            return (
              <li key={m.nhan} className="flex items-center" onPointerEnter={(e) => chuot(e, () => datSau(null, CHO_DOI))}>
                {m.duongDan ? <LinkMenu nhan={m.nhan} duongDan={m.duongDan} /> : null}
              </li>
            );
          }
          const dangXem = m.trangCon?.includes(hienTai) ?? false;
          const thuocTinhNut = {
            type: "button" as const,
            "aria-expanded": dangMo,
            "aria-controls": `${goc}-${i}`,
            onClick: () => dat(dangMo ? null : i),
          };
          const muiTen = (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={cn(
                "size-3.5 flex-none fill-none stroke-current stroke-2 transition-transform duration-300 [stroke-linecap:round] [stroke-linejoin:round]",
                dangMo && "rotate-180",
              )}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          );
          return (
            <li
              key={m.nhan}
              // Cao bằng header nên từ chữ xuống bảng không có khe hở, chuột đi xuống không bị tắt giữa chừng.
              className="relative flex items-center"
              onPointerEnter={(e) => chuot(e, () => datSau(i, mo === null ? CHO_MO : CHO_DOI))}
              onPointerLeave={(e) => chuot(e, () => datSau(null, CHO_DONG))}
              onKeyDown={phim}
              onBlur={(e) => e.relatedTarget instanceof Node && !e.currentTarget.contains(e.relatedTarget) && dangMo && dong()}
            >
              {m.duongDan ? (
                <>
                  <LinkMenu nhan={m.nhan} duongDan={m.duongDan} khiBam={dong} dangMo={dangMo} />
                  <button {...thuocTinhNut} aria-label={chu("Mở danh mục {ten}", { ten: m.nhan })} className={cn("-mr-1.5 px-1 py-2 text-mute transition-colors hover:text-ink", dangMo && "text-ink")}>
                    {muiTen}
                  </button>
                </>
              ) : (
                <button
                  {...thuocTinhNut}
                  // Chuột: rê vào đã mở rồi, bấm thêm không đóng lại ngay trước mắt.
                  onClick={(e) => (e.detail > 0 && window.matchMedia("(hover: hover)").matches ? dat(i) : thuocTinhNut.onClick())}
                  className={cn(LOP_LINK_MENU, "flex items-center gap-1", (dangMo || dangXem) && "text-ink after:scale-x-100")}
                >
                  {m.nhan}
                  {muiTen}
                </button>
              )}
              <div
                id={`${goc}-${i}`}
                className={cn(
                  "absolute top-full -left-5 rounded-2xl border border-line bg-white text-base font-normal whitespace-normal shadow-2xl shadow-ink/15",
                  "transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none",
                  dangMo ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible translate-y-2 opacity-0",
                )}
              >
                <NguCanhBang value={{ daMo, dong }}>{m.bang}</NguCanhBang>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Link trong bảng: chọn xong thì đóng bảng, trang đang xem thì tô nền. Nội dung bên trong render ở server. */
export function LinkTrongBang({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const { daMo, dong } = useContext(NguCanhBang);
  const hienTai = usePathname();
  return (
    <Link
      href={href}
      prefetch={daMo ? undefined : false}
      aria-current={hienTai === href ? "page" : undefined}
      onClick={(e) => {
        dong();
        khiBamLinkLoc(e, href);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}
