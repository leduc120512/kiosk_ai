"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { cn } from "@/lib/cn";
import { ScrollSmoother } from "@/lib/gsap";

const { hotline, zalo, messenger } = CAU_HINH_SITE.lienHe;
const SO_HOTLINE = hotline.replace(/\D/g, "");
const SO_ZALO = zalo.replace(/\D/g, "");

/** Vòng tiến độ quanh nút lên đầu trang (viewBox 0 0 48 48, bán kính 22). */
const CHU_VI = 2 * Math.PI * 22;

const IconDienThoai = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 fill-current", className)}>
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
  </svg>
);
const IconMessenger = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 fill-current", className)}>
    <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.2 5.42 3.15 7.16.16.15.26.35.27.57l.05 1.78a.8.8 0 0 0 1.12.71l1.99-.88a.8.8 0 0 1 .53-.04c.91.25 1.88.39 2.89.39 5.64 0 10-4.13 10-9.7S17.64 2 12 2zm6 7.46-2.94 4.66a1.5 1.5 0 0 1-2.17.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.16 2.4c-.42.32-.97-.18-.69-.63l2.94-4.66a1.5 1.5 0 0 1 2.17-.4l2.34 1.75a.6.6 0 0 0 .72 0l3.16-2.4c.42-.32.97.18.69.63z" />
  </svg>
);
const IconZalo = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn("text-[0.8125rem] font-bold tracking-tight", className)}>
    Zalo
  </span>
);
const IconLich = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={cn("size-6 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]", className)}
  >
    <rect x="3.5" y="5" width="17" height="15" rx="3" />
    <path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
  </svg>
);

interface Kenh {
  nhan: string;
  href?: string;
  mauNen: string;
  icon: ReactNode;
}

/**
 * Cụm liên hệ nổi góc phải dưới (theo mẫu nút "liên hệ" thu gọn):
 * - Thu gọn: một nút tròn, biểu tượng tự đổi lần lượt (gọi, Zalo, Messenger, đặt lịch) để gợi ý có nhiều kênh.
 * - Bấm: các kênh bung lên phía trên kèm nhãn, nút đổi thành dấu X. Esc hoặc bấm ra ngoài để thu lại.
 * - Kênh chưa có số / trang (CAU_HINH_SITE.lienHe) thì mở popup liên hệ thay vì link.
 * - Bên dưới: nút lên đầu trang có vòng tiến độ đọc trang, chỉ hiện khi đã cuộn xuống.
 * Nằm ngoài CuonMuot (position fixed).
 */
export function CtaNoi() {
  const batLienHe = useGiaoDienStore((s) => s.batLienHe);
  const [vao, setVao] = useState(false);
  const [mo, setMo] = useState(false);
  const [thuTuIcon, setThuTuIcon] = useState(0);
  const [tienDo, setTienDo] = useState(0);
  const [daCuon, setDaCuon] = useState(false);
  const goc = useRef<HTMLElement>(null);

  const kenh: Kenh[] = [
    { nhan: "Đặt lịch tư vấn", mauNen: "bg-highlight-dam text-ink shadow-highlight-dam/40", icon: <IconLich /> },
    {
      nhan: SO_HOTLINE ? `Gọi ${hotline}` : "Gọi tư vấn",
      href: SO_HOTLINE ? `tel:${SO_HOTLINE}` : undefined,
      mauNen: "bg-thanh-cong-dam text-white shadow-thanh-cong-dam/40",
      icon: <IconDienThoai className="animate-lac" />,
    },
    {
      nhan: "Chat Zalo",
      href: SO_ZALO ? `https://zalo.me/${SO_ZALO}` : undefined,
      mauNen: "bg-zalo text-white shadow-zalo/40",
      icon: <IconZalo />,
    },
    {
      nhan: "Chat Messenger",
      href: messenger ? `https://m.me/${messenger}` : undefined,
      mauNen: "bg-linear-to-br from-messenger to-brand text-white shadow-messenger/40",
      icon: <IconMessenger />,
    },
  ];
  // Biểu tượng xoay vòng trên nút thu gọn.
  const XOAY = [<IconDienThoai key="g" />, <IconZalo key="z" />, <IconMessenger key="m" />, <IconLich key="l" />];

  useEffect(() => {
    const hen = setTimeout(() => setVao(true), 800);
    // Gom các sự kiện cuộn: tính tối đa 1 lần mỗi khung hình, làm tròn để React không vẽ lại liên tục.
    let khung = 0;
    const doCuon = () => {
      if (khung) return;
      khung = requestAnimationFrame(() => {
        khung = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setTienDo(max > 0 ? Math.round(Math.min(1, window.scrollY / max) * 200) / 200 : 0);
        setDaCuon(window.scrollY > window.innerHeight * 0.6);
      });
    };
    doCuon();
    window.addEventListener("scroll", doCuon, { passive: true });
    window.addEventListener("resize", doCuon);
    return () => {
      clearTimeout(hen);
      cancelAnimationFrame(khung);
      window.removeEventListener("scroll", doCuon);
      window.removeEventListener("resize", doCuon);
    };
  }, []);

  // Đổi biểu tượng mỗi 2,2 giây khi đang thu gọn.
  useEffect(() => {
    if (mo) return;
    const nhip = setInterval(() => setThuTuIcon((i) => (i + 1) % XOAY.length), 2200);
    return () => clearInterval(nhip);
  }, [mo, XOAY.length]);

  // Đang mở: Esc hoặc bấm ra ngoài để thu lại.
  useEffect(() => {
    if (!mo) return;
    const phim = (e: KeyboardEvent) => e.key === "Escape" && setMo(false);
    const bamNgoai = (e: PointerEvent) => {
      if (!goc.current?.contains(e.target as Node)) setMo(false);
    };
    document.addEventListener("keydown", phim);
    document.addEventListener("pointerdown", bamNgoai);
    return () => {
      document.removeEventListener("keydown", phim);
      document.removeEventListener("pointerdown", bamNgoai);
    };
  }, [mo]);

  function lenDau() {
    const s = ScrollSmoother.get();
    if (s) s.scrollTo(0, true);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Mọi nút tròn trong cụm cùng một cỡ và cùng viền, để cụm đều nhau.
  const lopTron = "relative grid size-12 flex-none place-items-center rounded-full shadow-lg ring-2 ring-white md:size-13";

  return (
    <nav
      ref={goc}
      aria-label="Liên hệ nhanh"
      className={cn(
        // Khung không nhận chuột (phần trống không che trang), chỉ các nút nhận.
        "pointer-events-none fixed right-3 bottom-4 z-40 grid justify-items-end gap-3 transition duration-700 ease-[cubic-bezier(.2,.8,.2,1)] md:right-6 md:bottom-6",
        vao ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0",
      )}
    >
      {/* Các kênh: bung lên phía trên nút chính, lần lượt từ dưới lên. */}
      <ul id="cta-kenh" className="grid justify-items-end gap-3" inert={!mo}>
        {kenh.map((k, i) => {
          const tre = (kenh.length - 1 - i) * 60;
          const noiDung = (
            <>
              <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-ink shadow-lg ring-1 ring-line">
                {k.nhan}
              </span>
              <span className={cn(lopTron, k.mauNen)}>{k.icon}</span>
            </>
          );
          const lop = "flex items-center gap-3 transition hover:-translate-x-0.5";
          return (
            <li
              key={k.nhan}
              className={cn(
                "transition duration-400 ease-[cubic-bezier(.2,.8,.2,1.2)]",
                mo ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "translate-y-6 scale-75 opacity-0",
              )}
              style={{ transitionDelay: mo ? `${tre}ms` : "0ms" }}
            >
              {k.href ? (
                <a href={k.href} target={k.href.startsWith("http") ? "_blank" : undefined} rel="noopener" className={lop}>
                  {noiDung}
                </a>
              ) : (
                <button
                  type="button"
                  className={lop}
                  onClick={() => {
                    setMo(false);
                    batLienHe();
                  }}
                >
                  {noiDung}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {/* Nút chính: thu gọn thì biểu tượng tự đổi, mở thì thành dấu X. */}
      <button
        type="button"
        aria-label={mo ? "Đóng liên hệ nhanh" : "Mở liên hệ nhanh"}
        aria-expanded={mo}
        aria-controls="cta-kenh"
        onClick={() => setMo((v) => !v)}
        className={cn(
          "pointer-events-auto relative grid size-12 place-items-center rounded-full text-white shadow-lg ring-2 ring-white transition duration-500 hover:scale-105 md:size-13",
          mo ? "bg-ink shadow-ink/30" : "bg-linear-to-br from-brand to-messenger shadow-brand/40",
        )}
      >
        {!mo ? <span aria-hidden="true" className="absolute inset-0 animate-loang rounded-full bg-brand" /> : null}
        <span className="relative grid size-full place-items-center overflow-hidden rounded-full">
          {XOAY.map((icon, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={cn(
                "absolute inset-0 grid place-items-center transition duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
                !mo && i === thuTuIcon
                  ? "translate-y-0 rotate-0 opacity-100"
                  : !mo && i === (thuTuIcon + XOAY.length - 1) % XOAY.length
                    ? "-translate-y-full -rotate-45 opacity-0"
                    : "translate-y-full rotate-45 opacity-0",
              )}
            >
              {icon}
            </span>
          ))}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn(
              "absolute size-6 fill-none stroke-current stroke-[2.4] [stroke-linecap:round] transition duration-500",
              mo ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-90 opacity-0",
            )}
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </span>
      </button>

      {/* Lên đầu trang: vòng tiến độ đọc trang. Thu nhỏ biến mất khi đang ở đầu trang. */}
      <button
        type="button"
        onClick={lenDau}
        aria-label="Lên đầu trang"
        tabIndex={daCuon ? 0 : -1}
        aria-hidden={!daCuon}
        className={cn(
          "relative grid place-items-center overflow-hidden rounded-full bg-white text-brand shadow-lg ring-2 ring-white transition-all duration-500 hover:-translate-y-0.5",
          daCuon ? "pointer-events-auto size-12 opacity-100 md:size-13" : "size-0 opacity-0",
        )}
      >
        <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 size-full -rotate-90">
          <circle cx="24" cy="24" r="22" className="fill-none stroke-line stroke-2" />
          <circle
            cx="24"
            cy="24"
            r="22"
            className="fill-none stroke-brand stroke-2 [stroke-linecap:round]"
            strokeDasharray={CHU_VI}
            strokeDashoffset={CHU_VI * (1 - tienDo)}
          />
        </svg>
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="relative size-5 fill-none stroke-current stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]"
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
    </nav>
  );
}
