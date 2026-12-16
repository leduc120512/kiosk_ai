"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useTuChuyenSlide } from "@/hooks/useTuChuyenSlide";
import { cn } from "@/lib/cn";

interface DaiSlideProps {
  /** Tên dải cho trình đọc màn hình, vd "Các gói dịch vụ". */
  nhan: string;
  /** Mỗi phần tử con là một slide, tự đặt bề rộng (vd `w-full`, `w-[80%]`). */
  children: ReactNode;
  /** Tên từng slide, đọc ở chấm trang. */
  ten: string[];
  /** Hàng tab phía trên, cùng thứ tự với slide. Không có thì chỉ còn chấm trang. */
  tab?: ReactNode[];
  /** Căn giữa hàng tab (khi ít tab, đủ chỗ một hàng). */
  tabGiua?: boolean;
  batDau?: number;
  /** Class của dải khi lên giao diện web, vd "sm:grid-cols-3 sm:gap-5". Dải tự thành grid, không cuộn. */
  className?: string;
}

/**
 * Khối nhiều thẻ: mobile là dải slide vuốt ngang có tab, chấm trang, tự chuyển sau 5 giây; web là lưới tĩnh.
 * Các thẻ render ở server một lần, hai giao diện dùng chung, chỉ khác CSS.
 */
export function DaiSlide({ nhan, children, ten, tab, tabGiua = false, batDau = 0, className }: DaiSlideProps) {
  const ray = useRef<HTMLDivElement>(null);
  const hangTab = useRef<HTMLDivElement>(null);
  const { dang, chon } = useTuChuyenSlide({ ray, batDau });

  // Tab đang chọn nằm khuất thì kéo hàng tab theo (chỉ cuộn ngang hàng tab, không đụng trang).
  useEffect(() => {
    const h = hangTab.current;
    const t = h?.children[dang];
    if (!h || !(t instanceof HTMLElement)) return;
    h.scrollTo({ left: t.offsetLeft - (h.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
  }, [dang]);

  return (
    <div role="group" aria-label={nhan}>
      {tab ? (
        <div ref={hangTab} className={cn("dai-vuot relative -mx-4 mb-4 snap-none gap-1.5 px-4 pb-0 sm:hidden", tabGiua && "justify-center")}>
          {tab.map((t, i) => (
            <button
              key={ten[i]}
              type="button"
              aria-current={i === dang}
              onClick={() => chon(i)}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-300",
                i === dang ? "border-brand bg-brand text-white" : "border-line bg-white text-txt",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      ) : null}

      <div
        ref={ray}
        className={cn(
          "dai-vuot relative -mx-4 scroll-px-4 gap-3 overflow-y-hidden px-4 pt-1 pb-4 sm:mx-0 sm:grid sm:overflow-visible sm:p-0",
          className,
        )}
      >
        {children}
      </div>

      <div className="flex justify-center sm:hidden">
        {ten.map((t, i) => (
          <button key={t} type="button" aria-label={t} aria-current={i === dang} onClick={() => chon(i)} className="group grid h-8 place-items-center px-1">
            <span className="block h-2 w-2 rounded-full bg-brand-vien transition-all duration-300 group-aria-current:w-5.5 group-aria-current:bg-brand" />
          </button>
        ))}
      </div>
    </div>
  );
}
