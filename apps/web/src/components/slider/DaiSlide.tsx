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
 * Mobile:
 * - Tab: nền xanh trượt sang tab mới (đo vị trí tab, không đổi màu cái rụp). Trước khi JS chạy, tab đang chọn tự tô nền xanh,
 *   nên HTML từ server vẫn đúng. `tabGiua` (ít tab, vừa một hàng): thanh chọn bo tròn, nền trắng. Không thì dải chip vuốt sát mép;
 *   nền chip vẽ ở lớp dưới nền xanh (-z-2 và -z-1), nên nền xanh trượt qua chip khác mà không bị che.
 * - Chấm trang đang xem có vạch tiến độ chạy theo thời gian tự chuyển (useTuChuyenSlide).
 * - Thẻ hé bên cạnh lùi nhẹ, vuốt thì tiến lên (`.dai-truot` trong globals.css).
 */
export function DaiSlide({ nhan, children, ten, tab, tabGiua = false, batDau = 0, className }: DaiSlideProps) {
  const ray = useRef<HTMLDivElement>(null);
  const hangTab = useRef<HTMLDivElement>(null);
  const nenTab = useRef<HTMLSpanElement>(null);
  const hangCham = useRef<HTMLDivElement>(null);
  const { dang, chon } = useTuChuyenSlide({ ray, batDau, hangCham });

  // Nền xanh của tab: đặt đúng chỗ tab đang chọn; tab khuất thì kéo hàng tab theo (chỉ cuộn ngang hàng tab, không đụng trang).
  useEffect(() => {
    const h = hangTab.current;
    const nen = nenTab.current;
    const t = h?.querySelectorAll<HTMLElement>("[data-tab]")[dang];
    if (!h || !nen || !t) return;
    const datNen = () => {
      nen.style.translate = `${t.offsetLeft}px ${t.offsetTop}px`;
      nen.style.width = `${t.offsetWidth}px`;
      nen.style.height = `${t.offsetHeight}px`;
    };
    datNen();
    // Lần đầu: đặt chỗ xong mới bật hiệu ứng trượt, để nền không bay từ mép trái vào.
    const khung = requestAnimationFrame(() => h.setAttribute("data-san", ""));
    h.scrollTo({ left: t.offsetLeft - (h.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
    // Chữ tải xong, xoay màn: tab đổi bề rộng thì đo lại.
    const ro = new ResizeObserver(datNen);
    ro.observe(t);
    return () => {
      cancelAnimationFrame(khung);
      ro.disconnect();
    };
  }, [dang]);

  return (
    <div role="group" aria-label={nhan}>
      {tab ? (
        <div
          ref={hangTab}
          className={cn(
            "group/tab relative isolate mb-4 flex overflow-x-auto overscroll-x-contain [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden",
            tabGiua ? "bong-the mx-auto w-fit max-w-full rounded-full border border-line bg-white p-1" : "-mx-4 gap-1.5 px-4",
          )}
        >
          <span
            ref={nenTab}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 -z-1 rounded-full bg-brand opacity-0 shadow-md shadow-brand/25 group-data-[san]/tab:opacity-100 group-data-[san]/tab:transition-[translate,width] group-data-[san]/tab:duration-500 group-data-[san]/tab:ease-muot"
          />
          {tab.map((t, i) => (
            <button
              key={ten[i]}
              type="button"
              data-tab
              aria-current={i === dang}
              onClick={() => chon(i)}
              className={cn(
                "relative inline-flex flex-none items-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-[color,scale] duration-300 active:scale-[0.96]",
                tabGiua
                  ? "min-h-9"
                  : "min-h-10 before:absolute before:inset-0 before:-z-2 before:rounded-full before:border before:border-line before:bg-white",
                i === dang ? "bg-brand text-white group-data-[san]/tab:bg-transparent" : "text-txt",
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
          "dai-vuot dai-truot relative -mx-4 scroll-px-4 gap-3 overflow-y-hidden px-4 pt-1 pb-4 sm:mx-0 sm:grid sm:overflow-visible sm:p-0",
          className,
        )}
      >
        {children}
      </div>

      <div ref={hangCham} className="flex justify-center sm:hidden">
        {ten.map((t, i) => (
          <button
            key={t}
            type="button"
            aria-label={t}
            aria-current={i === dang}
            onClick={() => chon(i)}
            className="group grid h-8 place-items-center px-1 transition-transform active:scale-90"
          >
            <span className="block h-1.5 w-1.5 overflow-hidden rounded-full bg-brand-vien transition-[width] duration-500 ease-muot group-aria-current:w-6">
              {/* Vạch tiến độ: đầy sẵn ở chấm đang xem; lúc đang tự chuyển thì hook cho chạy từ rỗng tới đầy. */}
              <i data-vach className="block size-full origin-left scale-x-0 rounded-full bg-brand group-aria-current:scale-x-100" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
