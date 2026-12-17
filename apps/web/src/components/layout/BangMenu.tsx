import { NetBieuTuong } from "@/components/ui/BieuTuong";
import { cn } from "@/lib/cn";
import type { MucCon, MucHeader } from "@/lib/menu";
import { LinkTrongBang } from "./MenuNgang";

const LOP_DONG =
  "group/dong flex gap-3 rounded-xl p-2.5 transition-colors hover:bg-brand-nhat focus-visible:bg-brand-nhat aria-[current=page]:bg-brand-nhat";

function Dong({ m }: { m: MucCon }) {
  return (
    <LinkTrongBang href={m.duongDan} className={cn(LOP_DONG, !m.moTa && "items-center py-2")}>
      {m.bieuTuong ? (
        <span
          className={cn(
            "grid flex-none place-items-center rounded-xl bg-brand-nhat text-brand transition-colors group-hover/dong:bg-brand group-hover/dong:text-white",
            m.moTa ? "size-10" : "size-8.5",
          )}
        >
          <NetBieuTuong khoa={m.bieuTuong} className={m.moTa ? "size-5" : "size-4.5"} />
        </span>
      ) : null}
      <span className="min-w-0">
        <span className="line-clamp-2 text-[0.9375rem] leading-snug font-medium text-ink transition-colors group-hover/dong:text-brand">{m.nhan}</span>
        {m.moTa ? <span className="mt-0.5 block text-[0.8125rem] leading-snug text-mute">{m.moTa}</span> : null}
      </span>
    </LinkTrongBang>
  );
}

/** Bảng đổ xuống của một mục menu header: các nhóm đứng cạnh nhau, dưới cùng là link xem tất cả. Render ở server. */
export function BangMenu({ m }: { m: MucHeader }) {
  const nhom = m.nhom ?? [];
  const nhieuNhom = nhom.length > 1;
  const coMoTa = nhom.some((n) => n.ds.some((d) => d.moTa));
  return (
    <div className={cn("overflow-hidden rounded-2xl", coMoTa ? "w-[41rem]" : "w-[19rem]")}>
      <div className={cn("p-2.5", nhieuNhom && "grid grid-cols-2 gap-2.5")}>
        {nhom.map((n, i) => (
          <div key={n.ten ?? i} className={cn(i > 0 && "border-l border-line pl-2.5")}>
            {n.ten ? <p className="px-2.5 pt-2 pb-1 text-[0.8125rem] font-medium text-mute">{n.ten}</p> : null}
            <ul className={cn("grid gap-0.5", coMoTa && !nhieuNhom && "grid-cols-2")}>
              {n.ds.map((d) => (
                <li key={d.duongDan}>
                  <Dong m={d} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {m.tatCa ? (
        <LinkTrongBang
          href={m.tatCa.duongDan}
          className="group/tat-ca flex items-center justify-between gap-3 bg-soft px-5 py-3 text-[0.9375rem] font-medium text-ink transition-colors hover:text-brand"
        >
          {m.tatCa.nhan}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-4 fill-none stroke-current stroke-2 transition-transform group-hover/tat-ca:translate-x-1 [stroke-linecap:round] [stroke-linejoin:round]"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </LinkTrongBang>
      ) : null}
    </div>
  );
}
