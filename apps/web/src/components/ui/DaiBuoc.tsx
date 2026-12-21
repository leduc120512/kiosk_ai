import { DaiSlide } from "@/components/slider/DaiSlide";
import { chu } from "@/lib/chu";

interface Buoc {
  tieuDe: string;
  moTa: string;
}

/** Các bước đánh số. Web: một hàng ngang nối nhau; mobile: dải slide tự chuyển, mỗi bước một thẻ (giống trang chủ). */
export function DaiBuoc({ ds, nhan }: { ds: Buoc[]; nhan: string }) {
  return (
    <div data-aos="fade-up">
      <DaiSlide nhan={nhan} ten={ds.map((b, i) => chu("Bước {so}: {ten}", { so: i + 1, ten: b.tieuDe }))} className="sm:auto-cols-fr sm:grid-flow-col sm:gap-6">
        {ds.map((b, i) => (
          <div
            key={b.tieuDe}
            className="group bong-the relative grid w-[80%] content-start gap-1.5 overflow-hidden rounded-2xl border border-line bg-white p-5 sm:w-auto sm:justify-items-center sm:gap-2 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-center"
          >
            {/* Đường nối sang bước sau, chỉ ở web. */}
            <span
              aria-hidden="true"
              className="absolute top-8 left-[calc(50%+3rem)] hidden h-px w-[calc(100%-4.5rem)] bg-linear-to-r from-brand-vien to-brand-vien/0 group-last:hidden sm:block sm:group-last:hidden"
            />
            <b className="mb-2 grid size-12 place-items-center rounded-full bg-brand font-semibold text-white sm:mb-3 sm:size-16 sm:border sm:border-line sm:bg-white sm:text-xl sm:text-brand sm:shadow-md">
              {String(i + 1).padStart(2, "0")}
            </b>
            <h3 className="text-[1.0625rem] sm:text-lg">{b.tieuDe}</h3>
            <p className="text-sm text-txt sm:max-w-[32ch] sm:text-[0.9375rem]">{b.moTa}</p>
          </div>
        ))}
      </DaiSlide>
    </div>
  );
}
