"use client";

import Link from "@/components/common/Link";
import { useEffect, useId, useRef, useState } from "react";
import { BieuTuong, type TenBieuTuong } from "@/components/layout/bieu-tuong";
import { coRem, raRem } from "@/lib/rem";

export interface MucThaoTac {
  ten: string;
  icon: TenBieuTuong;
  lam?: () => void;
  /** Link trong trang quản trị. */
  href?: string;
  /** Link mở tab mới (trang trên web khách). */
  ngoai?: string;
  /** Việc khó lấy lại: chữ đỏ, có vạch ngăn phía trên. */
  nguy?: boolean;
}

/** Khe giữa nút và danh sách, lề tối thiểu tới mép màn (rem). */
const KHE = 0.375;
const LE = 0.5;

/**
 * Nút ba chấm cuối dòng bảng, bấm ra danh sách việc làm được với dòng đó.
 * Danh sách dùng popover của trình duyệt (nằm lớp trên cùng) nên không bị khung cuộn của bảng cắt mất.
 */
export function MenuThaoTac({ nhan, muc }: { nhan: string; muc: MucThaoTac[] }) {
  const id = useId();
  const nut = useRef<HTMLButtonElement>(null);
  const hop = useRef<HTMLDivElement>(null);
  const [mo, datMo] = useState(false);

  // Mở xong mới đo được cỡ danh sách: đặt dưới nút, thẳng mép phải; hết chỗ thì lật lên trên.
  const xep = () => {
    const n = nut.current?.getBoundingClientRect();
    const h = hop.current;
    if (!n || !h) return;
    const khe = KHE * coRem();
    const le = LE * coRem();
    const cao = h.offsetHeight;
    const duoi = n.bottom + khe + cao + le <= window.innerHeight;
    h.style.top = raRem(duoi ? n.bottom + khe : Math.max(le, n.top - khe - cao));
    h.style.left = raRem(Math.max(le, Math.min(n.right - h.offsetWidth, window.innerWidth - h.offsetWidth - le)));
  };

  // Cuộn, đổi cỡ màn thì đóng, không để danh sách trôi khỏi nút.
  useEffect(() => {
    if (!mo) return;
    const dong = () => hop.current?.hidePopover();
    window.addEventListener("scroll", dong, true);
    window.addEventListener("resize", dong);
    return () => {
      window.removeEventListener("scroll", dong, true);
      window.removeEventListener("resize", dong);
    };
  }, [mo]);

  const nhay = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const ds = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]")];
    const i = ds.indexOf(document.activeElement as HTMLElement);
    const toi = e.key === "Home" ? 0 : e.key === "End" ? ds.length - 1 : e.key === "ArrowDown" ? (i + 1) % ds.length : (i - 1 + ds.length) % ds.length;
    ds[toi]?.focus();
  };

  return (
    <>
      <button
        ref={nut}
        type="button"
        popoverTarget={id}
        aria-haspopup="menu"
        aria-expanded={mo}
        aria-label={nhan}
        title="Thao tác"
        className={`inline-grid h-8 w-8 place-items-center rounded-lg transition hover:bg-soft hover:text-ink ${mo ? "bg-soft text-ink" : "text-ink-3"}`}
      >
        <BieuTuong ten="ba-cham" className="h-5 w-5" />
      </button>
      <div
        ref={hop}
        id={id}
        popover="auto"
        role="menu"
        aria-label={nhan}
        onKeyDown={nhay}
        onToggle={(e) => {
          const bat = e.newState === "open";
          datMo(bat);
          if (!bat) return;
          xep();
          hop.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true });
        }}
        className="fixed inset-auto m-0 min-w-52 rounded-xl bg-the p-1.5 text-left whitespace-nowrap text-ink shadow-the-noi ring-1 ring-line"
      >
        {muc.map((m, i) => {
          const cls = `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition focus-visible:outline-none ${m.nguy ? "text-loi hover:bg-loi-nhat focus-visible:bg-loi-nhat" : "hover:bg-soft focus-visible:bg-soft"}`;
          const trong = (
            <>
              <BieuTuong ten={m.icon} className={`h-4 w-4 ${m.nguy ? "" : "text-ink-3"}`} />
              {m.ten}
            </>
          );
          const dong = () => hop.current?.hidePopover();
          return (
            <div key={m.ten} role="none" className={m.nguy && i ? "mt-1.5 border-t border-line pt-1.5" : ""}>
              {m.href ? (
                <Link role="menuitem" href={m.href} className={cls} onClick={dong}>
                  {trong}
                </Link>
              ) : m.ngoai ? (
                <a role="menuitem" href={m.ngoai} target="_blank" rel="noreferrer" className={cls} onClick={dong}>
                  {trong}
                </a>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  className={cls}
                  onClick={() => {
                    dong();
                    m.lam?.();
                  }}
                >
                  {trong}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
