import type { Ref } from "react";
import { cn } from "@/lib/cn";

interface HangChamProps {
  ref?: Ref<HTMLDivElement>;
  /** Tên từng slide, đọc cho trình đọc màn hình. */
  ten: string[];
  dang: number;
  chon: (i: number) => void;
  className?: string;
}

/** Hàng chấm trang dưới dải slide, chỉ ở mobile. Chấm đang xem kéo dài ra; bấm chấm thì nhảy tới slide đó. */
export function HangCham({ ref, ten, dang, chon, className }: HangChamProps) {
  return (
    <div ref={ref} className={cn("flex justify-center sm:hidden", className)}>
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
  );
}
