import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

interface PhanTrangProps {
  /** Tên cho trình đọc màn hình, vd "Phân trang bài viết". */
  nhan: string;
  /** Trang đang xem, đếm từ 1. */
  trang: number;
  tongSo: number;
  soMotTrang: number;
  /** Đơn vị đếm, vd "bài viết". */
  donVi: string;
  onDoi: (trang: number) => void;
}

const LOP_NUT =
  "grid size-11 place-items-center rounded-full border border-line bg-white text-[0.9375rem] font-medium transition hover:border-ink disabled:pointer-events-none disabled:opacity-40";

function MuiTen({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
      <path d={d} />
    </svg>
  );
}

/** Nút số trang, trước, sau. Nhiều trang thì chỉ hiện trang đầu, trang cuối và các trang cạnh trang đang xem. Một trang thì không hiện gì. */
export function PhanTrang({ nhan, trang, tongSo, soMotTrang, donVi, onDoi }: PhanTrangProps) {
  const tong = Math.ceil(tongSo / soMotTrang);
  if (tong < 2) return null;
  const hien = Array.from({ length: tong }, (_, i) => i + 1).filter((i) => i === 1 || i === tong || Math.abs(i - trang) <= 1);
  const dau = (trang - 1) * soMotTrang + 1;
  return (
    <nav aria-label={nhan} className="mt-6 grid justify-items-center gap-3 sm:mt-12">
      <ul className="flex items-center gap-1.5 sm:gap-2">
        <li>
          <button type="button" aria-label={chu("Trang trước")} disabled={trang === 1} onClick={() => onDoi(trang - 1)} className={LOP_NUT}>
            <MuiTen d="M15 6l-6 6 6 6" />
          </button>
        </li>
        {hien.map((i, k) => (
          <li key={i} className="flex items-center gap-1.5 sm:gap-2">
            {k > 0 && i - (hien[k - 1] ?? i) > 1 ? (
              <span aria-hidden="true" className="px-0.5 text-mute">
                …
              </span>
            ) : null}
            <button
              type="button"
              aria-label={chu("Trang {so}", { so: i })}
              aria-current={i === trang ? "page" : undefined}
              onClick={() => onDoi(i)}
              className={cn(LOP_NUT, i === trang && "border-ink bg-ink text-white")}
            >
              {i}
            </button>
          </li>
        ))}
        <li>
          <button type="button" aria-label={chu("Trang sau")} disabled={trang === tong} onClick={() => onDoi(trang + 1)} className={LOP_NUT}>
            <MuiTen d="M9 6l6 6-6 6" />
          </button>
        </li>
      </ul>
      <p aria-live="polite" className="text-[0.8125rem] text-mute">
        {chu("{dau} đến {cuoi} trong {tong} {donVi}", { dau, cuoi: Math.min(trang * soMotTrang, tongSo), tong: tongSo, donVi })}
      </p>
    </nav>
  );
}
