import type { ChinhSach } from "@kiosk-ai/shared/types";
import { dinhDangNgay } from "@kiosk-ai/shared/utils";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { chu, chuNoi } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { coNoiDung } from "./bo-trong";
import { ChuChinhSach } from "./ChuChinhSach";
import { OHinhDam } from "./HinhHaiLop";
import { NutIn } from "./NutIn";

/** Đầu trang chính sách: banner ảnh có h1, ngày áp dụng, nút in; ba ý chính nằm trên thẻ trắng đè lên mép dưới banner. */
export function DauChinhSach({ t }: { t: ChinhSach }) {
  const yChinh = t.yChinh.filter(coNoiDung);
  return (
    <>
      {/* pb: chừa chỗ cho thẻ ý chính đè lên. */}
      <section className={cn(LOP_BANNER, "dau-chinh-sach overflow-hidden sm:min-h-112", yChinh.length > 0 && "pb-11 sm:pb-19")}>
        <NoiDungBanner
          anh={t.anh}
          moTaAnh={t.moTaAnh}
          lopAnh="object-[55%_45%]"
          anhBenPhai
          duongDan={[{ nhan: t.ten, duongDan: `/${t.slug}` }]}
          tieuDe={
            <>
              {t.ten.slice(0, t.ten.length - t.chuNoi.length)}
              <span className="text-brand-vien print:text-brand">{t.chuNoi}</span>
            </>
          }
          lopTieuDe="text-[2.125rem] sm:text-[3.25rem]"
          moTa={t.moTa}
          nut={
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75 print:text-txt">
              {t.apDungTu ? <span>{chuNoi("Áp dụng từ {ngay}", { ngay: <ChuChinhSach chu={t.apDungTu} toi /> })}</span> : null}
              {t.capNhat ? <span>{chuNoi("Cập nhật {ngay}", { ngay: <time dateTime={t.capNhat}>{dinhDangNgay(t.capNhat)}</time> })}</span> : null}
              <NutIn />
            </div>
          }
        />
      </section>
      {yChinh.length > 0 ? (
        <div className="khung relative z-1 -mt-10 sm:-mt-17 print:mt-0 print:mb-7">
          <ul
            aria-label={chu("Ý chính")}
            className="grid rounded-2xl bg-white px-4.5 shadow-xl ring-1 shadow-ink/10 ring-line/60 sm:grid-cols-3 sm:px-0 sm:py-8 print:shadow-none"
          >
            {yChinh.map((y) => (
              <li
                key={y.tieuDe}
                className="flex items-center gap-4 border-t border-line py-3.5 first:border-0 sm:border-t-0 sm:border-l sm:px-8 sm:py-0"
              >
                <OHinhDam khoa={y.hinh} className="sm:size-15" lopHinh="sm:size-8" />
                <div>
                  <p className="text-[1.0625rem] leading-snug font-semibold text-ink sm:text-xl">
                    <ChuChinhSach chu={y.tieuDe} />
                  </p>
                  <p className="mt-0.5 text-[0.9375rem] leading-snug text-txt">
                    <ChuChinhSach chu={y.moTa} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
