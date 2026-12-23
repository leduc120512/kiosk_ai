import Image from "next/image";
import type { ReactNode } from "react";
import type { MangXaHoi, MucMenu } from "@kiosk-ai/shared/types";
import { coSoGoi, laEmail, laySite } from "@kiosk-ai/shared/utils";
import { NutLienKet } from "@/components/ui/NutBam";
import { chu, chuNoi } from "@/lib/chu";
import { LienKetFooter } from "./LienKetFooter";

/** Nhóm "Công ty" ở chân trang. Hàm, gọi lúc dựng (menu và chữ sửa được ở quản trị). */
const layCongTy = (): MucMenu[] => [
  ...laySite().menuChinh,
  { nhan: chu("Bảng giá"), duongDan: "/#goi" },
  { nhan: chu("Liên hệ tư vấn"), duongDan: "/#lien-he" },
];

/** Nét SVG (fill) của biểu tượng mạng xã hội. */
const NET_MXH: Record<keyof MangXaHoi, { nhan: string; d: string }> = {
  facebook: {
    nhan: "Facebook",
    d: "M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4V10.5H7.8v3h2.6V21z",
  },
  youtube: {
    nhan: "YouTube",
    d: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z",
  },
  tiktok: {
    nhan: "TikTok",
    d: "M16.6 3c.3 2.3 1.6 3.8 3.9 4v2.6a6.7 6.7 0 0 1-3.8-1.2v5.4c0 6.8-7.4 8.9-10.4 4-1.9-3.2-.7-8.7 5.5-8.9v2.8c-.5.1-1 .2-1.4.4-1.4.5-2.2 1.4-2 3 .4 3 6 3.9 5.5-2V3z",
  },
  linkedin: {
    nhan: "LinkedIn",
    d: "M6.9 8.7H3.6V20h3.3zM5.2 3.4a1.9 1.9 0 1 0 0 3.9 1.9 1.9 0 0 0 0-3.9zM20.4 13.5c0-3.3-.7-5.1-4-5.1a3.6 3.6 0 0 0-3.2 1.7V8.7H10V20h3.3v-5.6c0-1.5.3-2.9 2.1-2.9s1.8 1.7 1.8 3V20h3.2z",
  },
};

function BieuTuongDong({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="mt-0.5 grid size-8 flex-none place-items-center rounded-lg bg-white/5 text-brand-vien ring-1 ring-white/10"
    >
      <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
        {children}
      </svg>
    </span>
  );
}

/** Một nhóm ở chân trang, luôn hiện đủ. Tên nhóm dùng <p> thay heading để không làm rối cây heading của trang. */
function Nhom({ tieuDe, children }: { tieuDe: string; children: ReactNode }) {
  return (
    <>
      <p className="mb-2.5 text-sm font-semibold text-white sm:mb-4 sm:tracking-[0.12em] sm:uppercase">{tieuDe}</p>
      {children}
    </>
  );
}

const lopLink = "inline-block py-1.5 text-sm text-white/65 sm:py-1 sm:text-[0.9375rem] transition hover:translate-x-0.5 hover:text-white";

/**
 * Footer nền tối: dải kêu gọi tư vấn, 4 cột (thương hiệu, công ty, chính sách, liên hệ), dòng bản quyền.
 * Mobile: hai nhóm liên kết đứng cạnh nhau, liên hệ nằm dưới; mọi mục hiện sẵn, không gập (chốt 17/12/2026).
 * Mọi thông tin lấy từ laySite() (thông tin chung, sửa ở quản trị), không sửa ở đây.
 */
export function Footer() {
  const site = laySite();
  const { lienHe, chinhSach } = site;
  const banDo = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lienHe.diaChi)}`;
  const coHotline = coSoGoi(lienHe.hotline);
  const coEmail = laEmail(lienHe.email);
  const coGio = lienHe.gioLamViec.length > 0;
  const coLienHe = Boolean(lienHe.diaChi) || coHotline || coEmail || coGio;
  const mxh = (Object.keys(NET_MXH) as (keyof MangXaHoi)[]).filter((k) => lienHe.mangXaHoi[k]);

  return (
    <footer className="relative overflow-hidden bg-ink text-[0.9375rem] text-white/65">
      {/* Quầng sáng bằng gradient, không dùng filter blur cho nhẹ máy. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-52 left-[calc(25%-6rem)] size-[48rem] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-brand)_24%,transparent),color-mix(in_srgb,var(--color-brand)_14%,transparent)_45%,transparent)]"
      />

      <div className="khung relative">
        {/* Dải kêu gọi tư vấn. */}
        <div className="flex flex-col items-start justify-between gap-5 border-b border-white/10 py-8 sm:flex-row sm:items-center sm:py-12">
          <div>
            <p className="text-xl font-semibold tracking-tight text-balance text-white sm:text-2xl">{chu("Sẵn sàng đưa AI vào công việc của bạn?")}</p>
            <p className="mt-1.5">{chu("Chuyên viên gọi lại trong ngày làm việc, tư vấn miễn phí.")}</p>
          </div>
          <NutLienKet href="/#lien-he" className="bg-white text-ink hover:bg-white/90">
            {chu("Nhận tư vấn miễn phí")}
          </NutLienKet>
        </div>

        <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-x-5 gap-y-8 py-8 sm:grid-cols-2 sm:gap-10 sm:py-12 lg:grid-cols-[1.35fr_0.8fr_1.05fr_1.3fr] lg:gap-12">
          <div className="col-span-2 grid content-start gap-3 sm:col-span-1 sm:gap-4">
            <Image
              src="/images/logo-kiosk-ai-nen-toi.webp"
              alt={site.tenDayDu}
              width={189}
              height={50}
              className="h-12 w-auto justify-self-start"
            />
            <p className="font-semibold text-white">{lienHe.tenPhapLy || site.tenDayDu}</p>
            {lienHe.maSoDoanhNghiep ? <p className="-mt-2 text-sm">{lienHe.maSoDoanhNghiep}</p> : null}
            {site.moTa ? <p className="max-w-[38ch] leading-relaxed">{site.moTa}</p> : null}
            {mxh.length > 0 ? (
              <ul className="mt-1 flex gap-2.5">
                {mxh.map((k) => (
                  <li key={k}>
                    <a
                      href={lienHe.mangXaHoi[k]}
                      target="_blank"
                      rel="noopener"
                      aria-label={NET_MXH[k].nhan}
                      className="grid size-10 place-items-center rounded-xl bg-white/5 text-white ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-brand"
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-current">
                        <path d={NET_MXH[k].d} />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-label={chu("Công ty")}>
            <Nhom tieuDe={chu("Kiosk AI")}>
              <ul className="grid gap-1">
                {layCongTy().map((m) => (
                  <li key={m.duongDan}>
                    <LienKetFooter muc={m} className={lopLink} />
                  </li>
                ))}
              </ul>
            </Nhom>
          </nav>

          {chinhSach.length > 0 ? (
            <nav aria-label={chu("Chính sách và điều khoản")}>
              <Nhom tieuDe={chu("Chính sách và điều khoản")}>
                <ul className="grid gap-1">
                  {chinhSach.map((m) => (
                    <li key={m.duongDan}>
                      <LienKetFooter muc={m} className={lopLink} />
                    </li>
                  ))}
                </ul>
              </Nhom>
            </nav>
          ) : null}

          {coLienHe ? (
            <div className="col-span-2 sm:col-span-1">
              <Nhom tieuDe={chu("Thông tin liên hệ")}>
                <address className="grid gap-4 not-italic">
                  {lienHe.diaChi ? (
                    <p className="flex gap-3">
                      <BieuTuongDong>
                        <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                        <circle cx="12" cy="9.5" r="2.5" />
                      </BieuTuongDong>
                      <span>
                        {lienHe.diaChi}
                        <a
                          href={banDo}
                          target="_blank"
                          rel="noopener"
                          className="ml-1.5 font-medium whitespace-nowrap text-brand-vien hover:text-white"
                        >
                          {chu("(Chỉ đường)")}
                        </a>
                      </span>
                    </p>
                  ) : null}
                  {coHotline ? (
                    <p className="flex gap-3">
                      <BieuTuongDong>
                        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                      </BieuTuongDong>
                      <span>
                        {chuNoi("Hotline tư vấn: {hotline}", { hotline: <b className="font-semibold text-white">{lienHe.hotline}</b> })}
                      </span>
                    </p>
                  ) : null}
                  {coEmail ? (
                    <p className="flex gap-3">
                      <BieuTuongDong>
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="m3 7 9 6 9-6" />
                      </BieuTuongDong>
                      <span>
                        {chuNoi("Email: {email}", { email: <b className="font-semibold text-white">{lienHe.email}</b> })}
                      </span>
                    </p>
                  ) : null}
                  {coGio ? (
                    <div className="flex gap-3">
                      <BieuTuongDong>
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </BieuTuongDong>
                      <div>
                        <p className="font-medium text-white">{chu("Giờ làm việc")}</p>
                        {lienHe.gioLamViec.map((g) => (
                          <p key={g} className="mt-0.5">
                            {g}
                          </p>
                        ))}
                        <p className="mt-2 text-sm text-white/50">{chu("Ngoài giờ, bạn để lại thông tin, chúng tôi gọi lại sớm nhất.")}</p>
                      </div>
                    </div>
                  ) : null}
                </address>
              </Nhom>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-white/10 pt-5 pb-24 text-xs text-white/45 sm:py-6 sm:text-sm sm:flex-row">
          <span>{chu("© {nam} {ten}. Bảo lưu mọi quyền.", { nam: new Date().getFullYear(), ten: site.ten })}</span>
          <span>{chu("Dữ liệu khách hàng lưu trữ tại Việt Nam.")}</span>
        </div>
      </div>
    </footer>
  );
}
