import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { FormLienHe } from "./FormLienHe";

/** Nét SVG biểu tượng liên hệ, lấy từ bản khung. */
const NET = {
  hotline: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  email: "M3 7l9 6 9-6M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
  diaChi: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
} as const;

export function KhoiLienHe() {
  const { lienHe } = CAU_HINH_SITE;
  const ds = [
    { khoa: "hotline", nhan: "Hotline", giaTri: lienHe.hotline },
    { khoa: "email", nhan: "Email", giaTri: lienHe.email },
    { khoa: "diaChi", nhan: "Văn phòng", giaTri: lienHe.diaChi },
  ] as const;

  return (
    <section id="lien-he" className="relative bg-soft py-12 md:py-20">
      <div className="nen-cham-bi pointer-events-none absolute inset-0 mask-[radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div className="khung relative grid max-w-280 items-center gap-10 md:grid-cols-[1fr_minmax(0,31rem)] md:gap-18">
        <div className="grid content-center gap-4.5" data-aos="fade-up">
          <h2 className="text-3xl md:text-4xl">Liên hệ để được tư vấn giải pháp AI</h2>
          <p className="text-txt">
            Để lại thông tin, chuyên viên Kiosk AI sẽ gọi lại trong ngày làm việc để tìm hiểu nhu cầu và tư vấn giải pháp phù hợp với doanh
            nghiệp của bạn. Tư vấn hoàn toàn miễn phí.
          </p>
          <ul className="mt-3.5 grid gap-3.5">
            {ds.map((m) => (
              <li key={m.khoa} className="flex items-center gap-3.5">
                <i className="grid size-11 flex-none place-items-center rounded-xl border border-line bg-white not-italic">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="size-5 fill-none stroke-brand stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"
                  >
                    <path d={NET[m.khoa]} />
                  </svg>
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
