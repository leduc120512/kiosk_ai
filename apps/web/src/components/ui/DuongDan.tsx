import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { urlGoc } from "@/lib/seo";

export interface MucDuongDan {
  nhan: string;
  duongDan: string;
}

/** Đường dẫn trang (breadcrumb), kèm dữ liệu BreadcrumbList cho Google. "Trang chủ" tự thêm ở đầu, mục cuối là trang hiện tại. `toi`: đặt trên nền tối. */
export function DuongDan({ ds, toi = false }: { ds: MucDuongDan[]; toi?: boolean }) {
  const tatCa = [{ nhan: chu("Trang chủ"), duongDan: "/" }, ...ds];
  return (
    <nav aria-label={chu("Đường dẫn")} className={cn("text-sm", toi ? "text-white/75" : "text-mute")}>
      <ol className="flex flex-wrap gap-x-2">
        {tatCa.map((m, i) => (
          <li key={m.duongDan} className="flex gap-x-2">
            {i > 0 ? (
              <span aria-hidden="true" className={toi ? "text-white/40" : "text-cham"}>
                /
              </span>
            ) : null}
            {i === tatCa.length - 1 ? (
              <span aria-current="page" className="line-clamp-1">
                {m.nhan}
              </span>
            ) : (
              <Link href={m.duongDan} className={toi ? "hover:text-white" : "hover:text-ink"}>
                {m.nhan}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd
        duLieu={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: tatCa.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.nhan, item: `${urlGoc()}${m.duongDan}` })),
        }}
      />
    </nav>
  );
}
