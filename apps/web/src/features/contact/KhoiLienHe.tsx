import { coSoGoi, laEmail, laySite } from "@kiosk-ai/shared/utils";
import { chu, chuNoi } from "@/lib/chu";
import { FormLienHe } from "./FormLienHe";

/** Nét SVG biểu tượng liên hệ, lấy từ bản khung. */
const NET = {
  hotline: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  email: "M3 7l9 6 9-6M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
  diaChi: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
} as const;

function Net({ khoa, className }: { khoa: keyof typeof NET; className: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`flex-none fill-none stroke-brand stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round] ${className}`}>
      <path d={NET[khoa]} />
    </svg>
  );
}

/**
 * Khối liên hệ: web là danh sách thông tin cạnh form; mobile là 3 nút gọi, email, chỉ đường rồi tới form.
 * Chưa có số, email thật (laySite().lienHe) thì nút gọi, email trượt xuống form ngay dưới; dòng thông tin (biểu tượng, nhãn) thì ẩn.
 */
export function KhoiLienHe() {
  const { lienHe } = laySite();
  const soHotline = lienHe.hotline.replace(/\D/g, "");
  const nut = [
    { khoa: "hotline", nhan: chu("Gọi hotline"), href: soHotline ? `tel:${soHotline}` : "#form-lien-he" },
    { khoa: "email", nhan: chu("Gửi email"), href: laEmail(lienHe.email) ? `mailto:${lienHe.email}` : "#form-lien-he" },
    ...(lienHe.diaChi ? [{ khoa: "diaChi", nhan: chu("Chỉ đường"), href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lienHe.diaChi)}` } as const] : []),
  ] as const;
  const ds = (
    [
      { khoa: "hotline", nhan: chu("Hotline"), giaTri: lienHe.hotline, co: coSoGoi(lienHe.hotline) },
      { khoa: "email", nhan: chu("Email"), giaTri: lienHe.email, co: laEmail(lienHe.email) },
      { khoa: "diaChi", nhan: chu("Văn phòng"), giaTri: lienHe.diaChi, co: lienHe.diaChi !== "" },
    ] as const
  ).filter((m) => m.co);

  return (
    <section id="lien-he" className="xen-ke relative py-10 sm:py-20">
      <div className="khung relative grid max-w-280 items-center gap-5 sm:grid-cols-[1fr_minmax(0,31rem)] sm:gap-18">
        <div className="grid content-center gap-2.5 sm:gap-4.5" data-aos="fade-up">
          <h2 className="text-2xl leading-tight sm:text-3xl">{chuNoi("Liên hệ để được tư\u00a0vấn giải pháp AI")}</h2>
          <p className="text-[0.9375rem] text-txt sm:hidden">{chu("Chuyên viên gọi lại trong ngày làm việc. Tư vấn hoàn toàn miễn phí.")}</p>
          <ul className="mt-2 grid auto-cols-fr grid-flow-col gap-2 sm:hidden">
            {nut.map((n) => (
              <li key={n.khoa}>
                <a
                  href={n.href}
                  {...(n.khoa === "diaChi" ? { target: "_blank", rel: "noopener" } : {})}
                  className="bong-the grid justify-items-center gap-1.5 rounded-2xl border border-line bg-white px-1.5 py-3 text-[0.8125rem] font-medium transition-transform active:scale-[0.96]"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-nhat">
                    <Net khoa={n.khoa} className="size-5" />
                  </span>
                  {n.nhan}
                </a>
              </li>
            ))}
          </ul>
          {lienHe.diaChi ? (
            <p className="flex gap-2 text-[0.8125rem] text-txt sm:hidden">
              <Net khoa="diaChi" className="mt-0.5 size-4" />
              {lienHe.diaChi}
            </p>
          ) : null}

          <p className="hidden text-txt sm:block">
            {chu(
              "Để lại thông tin, chuyên viên Kiosk AI sẽ gọi lại trong ngày làm việc để tìm hiểu nhu cầu và tư vấn giải pháp phù hợp với doanh nghiệp của bạn. Tư vấn hoàn toàn miễn phí.",
            )}
          </p>
          <ul className="mt-3.5 hidden gap-3.5 sm:grid">
            {ds.map((m) => (
              <li key={m.khoa} className="flex items-center gap-3.5">
                <i className="grid size-11 flex-none place-items-center rounded-xl border border-line bg-white not-italic">
                  <Net khoa={m.khoa} className="size-5" />
                </i>
                <span className="font-medium">
                  <small className="block text-xs font-normal text-mute">{m.nhan}</small>
                  {m.giaTri}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <FormLienHe />
      </div>
    </section>
  );
}
