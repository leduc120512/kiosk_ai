import Link from "@/components/common/Link";

export interface DongThanh {
  ten: string;
  n: number;
  href?: string;
}

/**
 * Thanh ngang một chuỗi: tên bên trái, thanh dài theo số, số ở đầu thanh.
 * Dạng danh sách xếp hạng nên đọc được như một bảng (không cần chú giải, không cần bảng ẩn).
 */
export function BieuDoThanh({ ds, donVi }: { ds: DongThanh[]; donVi: string }) {
  const lon = Math.max(1, ...ds.map((x) => x.n));
  const tong = ds.reduce((t, x) => t + x.n, 0);
  if (!tong) return <p className="py-8 text-center text-sm text-ink-3">Chưa có số liệu.</p>;
  return (
    <ul className="space-y-3">
      {ds.map((x) => {
        const ten = x.href ? (
          <Link href={x.href} className="hover:text-brand-chu hover:underline">
            {x.ten}
          </Link>
        ) : (
          x.ten
        );
        return (
          <li key={x.ten} title={`${x.ten}: ${x.n} ${donVi} (${Math.round((x.n / tong) * 100)}%)`}>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate text-ink">{ten}</span>
              <span className="font-semibold text-ink tabular-nums">{x.n}</span>
            </div>
            <div className="h-2 rounded-full bg-soft">
              <div className="h-2 rounded-full bg-brand" style={{ width: `${(x.n / lon) * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
