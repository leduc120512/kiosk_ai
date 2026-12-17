"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { LOP_O_NHAP } from "./lop-o-nhap";

export interface LuaChon {
  giaTri: string;
  nhan: string;
}

interface OChonProps {
  /** Tên trường khi gửi form. */
  ten: string;
  nhan: string;
  ds: LuaChon[];
  giaTri: string;
  onDoi: (giaTri: string) => void;
  /** "form": nhãn nằm trên, ô giống các ô nhập. "thanh-tim": nhãn nằm trong ô, vd "Mức lương: Tất cả". */
  kieu?: "form" | "thanh-tim";
}

/** Ô trong thanh tìm, dùng chung cho ô chọn và ô gõ chữ. */
export const LOP_O_THANH_TIM =
  "flex min-h-14 w-full min-w-0 items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-2 text-left transition hover:border-brand-vien focus-within:border-brand focus-within:ring-[0.1875rem] focus-within:ring-brand/15 sm:px-4";
/** Nhãn và giá trị trong ô: mobile nhãn nằm trên cho đủ chỗ, desktop nằm cùng dòng. */
export const LOP_CHU_THANH_TIM = "min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-2";
export const LOP_NHAN_THANH_TIM = "block flex-none text-xs text-mute sm:text-base";

const KHOANG_TRONG = 8;

/**
 * Ô chọn tự vẽ thay cho <select> của trình duyệt. Bàn phím như select thật: mũi tên, Home, End, Enter, Esc, gõ chữ đầu.
 * Danh sách tự mở lên trên hoặc xuống dưới, canh trái hoặc phải theo chỗ trống trên màn.
 */
export function OChon({ ten, nhan, ds, giaTri, onDoi, kieu = "form" }: OChonProps) {
  const id = useId();
  const khung = useRef<HTMLDivElement>(null);
  const bang = useRef<HTMLUListElement>(null);
  const [mo, setMo] = useState(false);
  /** Mục đang được bàn phím hoặc chuột chỉ tới. */
  const [tro, setTro] = useState(0);
  const [huong, setHuong] = useState({ len: false, phai: false });
  const trongThanh = kieu === "thanh-tim";
  const viTri = Math.max(
    0,
    ds.findIndex((x) => x.giaTri === giaTri),
  );

  // Bấm ra ngoài thì đóng.
  useEffect(() => {
    if (!mo) return;
    const ngoai = (e: PointerEvent) => {
      if (e.target instanceof Node && !khung.current?.contains(e.target)) setMo(false);
    };
    document.addEventListener("pointerdown", ngoai);
    return () => document.removeEventListener("pointerdown", ngoai);
  }, [mo]);

  // Mở ra: chọn hướng theo chỗ trống. Danh sách dài thì cuộn cho mục đang trỏ vào khung nhìn.
  useEffect(() => {
    const b = bang.current;
    const muc = b?.children[tro];
    if (!mo || !b || !(muc instanceof HTMLElement)) return;
    if (muc.offsetTop < b.scrollTop) b.scrollTop = muc.offsetTop - KHOANG_TRONG;
    else if (muc.offsetTop + muc.offsetHeight > b.scrollTop + b.clientHeight) b.scrollTop = muc.offsetTop + muc.offsetHeight - b.clientHeight + KHOANG_TRONG;
  }, [mo, tro]);

  function moRa() {
    const r = khung.current?.getBoundingClientRect();
    if (r) {
      const duoi = innerHeight - r.bottom;
      // 2.75rem một dòng, tối đa 17rem, theo cỡ chữ gốc đang dùng.
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const can = Math.min(ds.length * 2.75 + 1, 17) * rem + KHOANG_TRONG;
      setHuong({ len: duoi < can && r.top > duoi, phai: r.left + r.width / 2 > innerWidth / 2 });
    }
    setTro(viTri);
    setMo(true);
  }
  function chon(i: number) {
    const muc = ds[i];
    if (muc) onDoi(muc.giaTri);
    setMo(false);
  }

  function phim(e: KeyboardEvent<HTMLButtonElement>) {
    const cuoi = ds.length - 1;
    if (e.key === "Tab") return setMo(false);
    if (e.key === "Escape") {
      if (!mo) return;
      // Chỉ đóng danh sách, không đóng hộp thoại đang chứa ô này.
      e.preventDefault();
      e.stopPropagation();
      return setMo(false);
    }
    const dich: Record<string, number> = { ArrowDown: Math.min(tro + 1, cuoi), ArrowUp: Math.max(tro - 1, 0), Home: 0, End: cuoi };
    const moi = dich[e.key];
    if (moi !== undefined) {
      e.preventDefault();
      return mo ? setTro(moi) : moRa();
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      return mo ? chon(tro) : moRa();
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const khop = (x: LuaChon | undefined) => x?.nhan.toLowerCase().startsWith(e.key.toLowerCase());
      // Tìm từ sau mục đang trỏ, hết thì vòng lại đầu.
      const buoc = ds.findIndex((_, i) => khop(ds[(tro + 1 + i) % ds.length]));
      if (buoc < 0) return;
      if (!mo) moRa();
      setTro((tro + 1 + buoc) % ds.length);
    }
  }

  const chuNhan = (
    <span id={`${id}-nhan`} className={trongThanh ? LOP_NHAN_THANH_TIM : "text-sm font-medium text-txt"}>
      {trongThanh ? `${nhan}:` : nhan}
    </span>
  );
  return (
    <div ref={khung} className={cn("relative min-w-0", !trongThanh && "grid gap-1.5")}>
      {trongThanh ? null : chuNhan}
      <input type="hidden" name={ten} value={giaTri} />
      <div className="relative min-w-0">
        <button
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={mo}
          aria-controls={`${id}-bang`}
          aria-labelledby={`${id}-nhan ${id}-chon`}
          aria-activedescendant={mo ? `${id}-${tro}` : undefined}
          onClick={() => (mo ? setMo(false) : moRa())}
          onKeyDown={phim}
          className={cn(
            "cursor-pointer outline-none",
            trongThanh ? LOP_O_THANH_TIM : `${LOP_O_NHAP} flex items-center gap-3 text-left`,
            mo && "border-brand ring-[0.1875rem] ring-brand/15 hover:border-brand",
          )}
        >
          <span className={trongThanh ? LOP_CHU_THANH_TIM : "min-w-0 flex-1"}>
            {trongThanh ? chuNhan : null}
            <span id={`${id}-chon`} className={cn("block truncate text-base text-ink", trongThanh ? "font-semibold" : "font-normal")}>
              {ds[viTri]?.nhan}
            </span>
          </span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn(
              "size-4 flex-none fill-none stroke-mute stroke-2 transition-transform duration-200 [stroke-linecap:round] [stroke-linejoin:round]",
              mo && "rotate-180 stroke-brand",
            )}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        {mo ? (
          <ul
            ref={bang}
            id={`${id}-bang`}
            role="listbox"
            aria-labelledby={`${id}-nhan`}
            data-lenis-prevent
            className={cn(
              "absolute z-20 max-h-68 w-max max-w-[calc(100vw-2rem)] min-w-full overflow-y-auto overscroll-contain rounded-xl border border-line bg-white p-1.5 text-ink shadow-2xl shadow-ink/20 transition duration-200 starting:opacity-0",
              huong.len ? "bottom-full mb-2 starting:translate-y-1.5" : "top-full mt-2 starting:-translate-y-1.5",
              huong.phai ? "right-0" : "left-0",
              !trongThanh && "w-full",
            )}
          >
            {ds.map((x, i) => (
              <li
                key={x.giaTri}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === viTri}
                // Giữ tiêu điểm ở nút để bàn phím vẫn chạy tiếp.
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => setTro(i)}
                onClick={() => chon(i)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-between gap-6 rounded-lg px-3 py-2 text-[0.9375rem] leading-snug font-normal transition-colors",
                  i === tro && "bg-brand-nhat",
                  i === viTri && "font-semibold text-brand",
                )}
              >
                {x.nhan}
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={cn("size-4.5 flex-none fill-none stroke-brand stroke-[2.2] [stroke-linecap:round] [stroke-linejoin:round]", i !== viTri && "invisible")}
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
