import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_PHU, THE } from "@/components/common/ui";

export interface DongTomTat {
  nhan: string;
  giaTri: React.ReactNode;
}

/**
 * Thẻ tóm tắt cột trái trang sửa, dưới danh sách phần (như "Thông tin đề xuất" ở màn Chi tiết của ERP):
 * nhãn bên trái, giá trị bên phải; nút xem trang trên web ở cuối.
 */
export function TomTatBanGhi({ tieuDe, dong, xemTrenWeb, them }: { tieuDe: string; dong: DongTomTat[]; xemTrenWeb?: string; them?: React.ReactNode }) {
  return (
    <section className={THE}>
      <h2 className="flex items-center gap-2 border-b border-line px-5 py-3.5 font-semibold text-ink">
        <BieuTuong ten="bai" className="h-4 w-4 text-brand-chu" />
        {tieuDe}
      </h2>
      <dl className="space-y-2.5 px-5 py-4 text-sm">
        {dong.filter((d) => d.giaTri !== "" && d.giaTri != null).map((d) => (
          <div key={d.nhan} className="flex items-start justify-between gap-3">
            <dt className="shrink-0 text-ink-2">{d.nhan}</dt>
            <dd className="min-w-0 text-right font-medium break-words text-ink">{d.giaTri}</dd>
          </div>
        ))}
      </dl>
      {them}
      {xemTrenWeb ? (
        <div className="border-t border-line px-5 py-3">
          <a href={xemTrenWeb} target="_blank" rel="noopener" className={`${NUT_PHU} w-full`}>
            <BieuTuong ten="mo-ngoai" className="h-4 w-4" />
            Xem trên web
          </a>
        </div>
      ) : null}
    </section>
  );
}
