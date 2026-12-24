"use client";

import { useEffect, useRef, useState } from "react";
import { CHU_TRO_LY } from "@kiosk-ai/shared/data";
import { useGiaoDienStore, useTroLyStore } from "@/stores";
import { dichSau } from "@kiosk-ai/shared/utils";
import { cuonLenDau } from "@/components/motion/CuonMuot";
import { ID_KHUNG_TRO_LY, ID_NUT_TRO_LY } from "@/features/assistant/hang-so";
import { KhungTroLy, taiNoiDungTroLy } from "@/features/assistant/KhungTroLy";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { khiRanh } from "@/lib/khi-ranh";
import { layDsKenh, IconAI, IconDienThoai, IconLich, IconMessenger, IconZalo } from "./kenh-lien-he";

/** Vòng tiến độ quanh nút lên đầu trang (viewBox 0 0 48 48, bán kính 22). */
const CHU_VI = 2 * Math.PI * 22;

/** Lò xo mềm dùng chung cho nút trợ lý và khung chat. */
const EASE_LO_XO = "ease-[cubic-bezier(.22,1,.36,1)]";

/**
 * Cụm nút nổi góc phải dưới, từ trên xuống:
 * 1. Nút Trợ lý Kiosk AI (riêng): bấm mở khung chat ngay phía trên (mobile: tấm trượt từ đáy), nút đổi thành dấu X.
 * 2. Nút liên hệ (tròn, không nhãn): thu gọn thì biểu tượng tự đổi lần lượt (gọi, Zalo, Messenger, đặt lịch); bấm thì các kênh bung lên
 *    phía trên kèm nhãn, nút đổi thành dấu X. Esc hoặc bấm ra ngoài để thu lại. Chỉ có kênh đã điền số, trang;
 *    "Đặt lịch tư vấn" luôn có, mở popup liên hệ.
 * 3. Nút lên đầu trang có vòng tiến độ đọc trang, chỉ hiện khi đã cuộn xuống.
 * Khung chat và danh sách kênh không mở cùng lúc (cùng chỗ phía trên). Khung nút không nhận chuột, chỉ các nút nhận.
 * Mobile: nút nhỏ hơn web; cuộn xuống đọc thì cả cụm trượt ra mép phải cho khỏi che chữ, cuộn lên thì về (`lui-khi-cuon`, đi cùng header).
 *   Đang mở khung chat hoặc danh sách kênh thì đứng yên.
 * Khung nav không dùng transform: khung chat trên mobile là `fixed` theo màn hình, transform ở tổ tiên sẽ làm lệch.
 */
export function CtaNoi() {
  const CHU_AI = dichSau(CHU_TRO_LY.giaoDien);
  const dsKenh = layDsKenh();
  const batLienHe = useGiaoDienStore((s) => s.batLienHe);
  const moTroLy = useTroLyStore((s) => s.mo);
  const daMoTroLy = useTroLyStore((s) => s.daMo);
  const doiTroLy = useTroLyStore((s) => s.doi);
  const tatTroLy = useTroLyStore((s) => s.tat);
  // Menu mobile mở toàn màn và đã có nút liên hệ ở đáy: ẩn cụm nổi cho khỏi đè.
  const moMenu = useGiaoDienStore((s) => s.moMenuMobile);
  const [vao, setVao] = useState(false);
  const [mo, setMo] = useState(false);
  const [thuTuIcon, setThuTuIcon] = useState(0);
  const [daCuon, setDaCuon] = useState(false);
  const goc = useRef<HTMLElement>(null);
  /** Vòng tiến độ đọc trang: ghi thẳng vào SVG, không qua state, để cuộn không vẽ lại cả cụm nút. */
  const vongTienDo = useRef<SVGCircleElement>(null);

  // Biểu tượng xoay vòng trên nút liên hệ thu gọn.
  const XOAY = [<IconDienThoai key="g" />, <IconZalo key="z" />, <IconMessenger key="m" />, <IconLich key="l" />];

  useEffect(() => {
    const hen = setTimeout(() => setVao(true), 800);
    // Gom các sự kiện cuộn: tính tối đa 1 lần mỗi khung hình. Chỉ `daCuon` là state (ít khi đổi).
    let khung = 0;
    const doCuon = () => {
      if (khung) return;
      khung = requestAnimationFrame(() => {
        khung = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const tienDo = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        vongTienDo.current?.setAttribute("stroke-dashoffset", String(CHU_VI * (1 - tienDo)));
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

  // Tải trước phần trò chuyện lúc rảnh, để bấm nút trợ lý là có ngay.
  useEffect(() => khiRanh(() => void taiNoiDungTroLy()), []);

  // Đổi biểu tượng mỗi 2,2 giây khi đang thu gọn.
  useEffect(() => {
    if (mo) return;
    const nhip = setInterval(() => setThuTuIcon((i) => (i + 1) % XOAY.length), 2200);
    return () => clearInterval(nhip);
  }, [mo, XOAY.length]);

  // Danh sách kênh đang mở: Esc hoặc bấm ra ngoài để thu lại.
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

  // Mọi nút tròn trong cụm cùng một cỡ và cùng viền, để cụm đều nhau.
  const lopTron = "relative grid size-11 flex-none place-items-center rounded-full shadow-lg ring-2 ring-white sm:size-13";
  // Hiện dần lúc vào trang. Mobile: khung chat là tấm phủ đáy màn, các nút mờ đi bên dưới.
  const lopVao = cn(
    "transition duration-700 ease-[cubic-bezier(.2,.8,.2,1)]",
    vao && !moMenu ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0",
    vao && moTroLy && "opacity-0 sm:opacity-100",
    !mo && !moTroLy && "lui-khi-cuon",
  );

  return (
    <>
      {/* Mobile: phủ tối trang khi khung chat mở. Chạm vào nền thì khung chat tự thu (bắt pointerdown ngoài khung).
          Nền nhận chạm thay cho trang bên dưới, và còn nhận đến hết lúc mờ đi (visibility tắt sau cùng),
          để cú chạm thu khung không bấm nhầm vào link ở đầu trang. */}
      <div
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-39 bg-ink/45 sm:hidden",
          moTroLy
            ? "visible opacity-100 transition-opacity duration-380"
            : "invisible opacity-0 transition-[opacity,visibility] duration-240",
        )}
      />
      <nav
        ref={goc}
        aria-label={chu("Liên hệ nhanh")}
        inert={moMenu}
        className={cn(
          "pointer-events-none fixed z-40 grid justify-items-end gap-2.5 sm:right-6 sm:bottom-6 sm:gap-3",
          // Mobile: chừa vùng an toàn (tai thỏ, thanh home) khi máy có.
          "right-[max(0.75rem,env(safe-area-inset-right))] bottom-[max(1rem,calc(env(safe-area-inset-bottom)_+_0.5rem))]",
        )}
      >
        {/* 1. Trợ lý Kiosk AI. Khung chat nằm trong khối này để neo ngay trên nút (web). */}
        <div className="relative grid justify-items-end">
          {daMoTroLy ? <KhungTroLy /> : null}
          {/* Danh sách kênh liên hệ đang bung đè lên chỗ này: nút trợ lý tạm ẩn. */}
          <div inert={mo} className={cn(lopVao, mo && "translate-y-4 scale-75 opacity-0")}>
            <button
              id={ID_NUT_TRO_LY}
              type="button"
              aria-label={moTroLy ? CHU_AI.dongNut : CHU_AI.moNut}
              aria-expanded={moTroLy}
              aria-controls={daMoTroLy ? ID_KHUNG_TRO_LY : undefined}
              onClick={() => {
                setMo(false);
                doiTroLy();
              }}
              onPointerEnter={() => void taiNoiDungTroLy()}
              onFocus={() => void taiNoiDungTroLy()}
              className={cn(
                lopTron,
                "group pointer-events-auto bg-ink text-white transition duration-320 hover:scale-105 active:scale-90",
                EASE_LO_XO,
                moTroLy ? "shadow-ink/30" : "shadow-brand-dam/40",
              )}
            >
              {/* Nền chuyển màu mờ dần thành nền tối khi mở (gradient không chuyển tiếp được). */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 rounded-full bg-linear-to-br from-ink via-brand-dam to-brand transition-opacity duration-320",
                  moTroLy ? "opacity-0" : "opacity-100",
                )}
              />
              {/* Nhãn khi rê chuột (web). */}
              {!moTroLy ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-[calc(100%+0.75rem)] hidden -translate-y-1/2 translate-x-1 rounded-full bg-ink px-3.5 py-1.5 font-tieu-de text-sm font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:block"
                >
                  {CHU_AI.nhanNut}
                </span>
              ) : null}
              <span className="relative grid size-full place-items-center overflow-hidden rounded-full">
                {/* Tia sáng xoay thành dấu X khi mở, và ngược lại. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 grid place-items-center transition duration-320",
                    EASE_LO_XO,
                    moTroLy ? "scale-50 rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100",
                  )}
                >
                  <IconAI />
                </span>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={cn(
                    "absolute size-6 fill-none stroke-current stroke-[2.4] [stroke-linecap:round] transition duration-320",
                    EASE_LO_XO,
                    moTroLy ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-90 opacity-0",
                  )}
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -top-1 -right-1.5 rounded-full bg-highlight px-1.5 py-0.5 font-tieu-de text-[0.625rem] leading-none font-bold text-ink ring-2 ring-white transition duration-320",
                  EASE_LO_XO,
                  moTroLy ? "scale-0 opacity-0" : "scale-100 opacity-100",
                )}
              >
                {CHU_AI.huyHieuNut}
              </span>
            </button>
          </div>
        </div>

        {/* 2. Liên hệ: các kênh bung lên phía trên nút, lần lượt từ dưới lên. */}
        <div className={cn("relative grid justify-items-end", lopVao)}>
          <ul id="cta-kenh" className="absolute right-0 bottom-[calc(100%+0.75rem)] grid justify-items-end gap-3" inert={!mo}>
            {dsKenh.map((k, i) => {
              const tre = (dsKenh.length - 1 - i) * 60;
              const noiDung = (
                <>
                  <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-ink shadow-lg ring-1 ring-line">
                    {k.nhan}
                  </span>
                  <span className={cn(lopTron, k.mauNen)}>{k.icon(k.lopIcon)}</span>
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

          {/* Nút liên hệ: thu gọn thì biểu tượng tự đổi, mở thì thành dấu X. */}
          <button
            type="button"
            aria-label={mo ? chu("Đóng liên hệ nhanh") : chu("Mở liên hệ nhanh")}
            aria-expanded={mo}
            aria-controls="cta-kenh"
            onClick={() => {
              tatTroLy();
              setMo((v) => !v);
            }}
            className={cn(
              "pointer-events-auto relative grid size-11 place-items-center rounded-full text-white shadow-lg ring-2 ring-white transition duration-500 hover:scale-105 active:scale-90 sm:size-13",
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
        </div>

        {/* 3. Lên đầu trang: vòng tiến độ đọc trang. Thu nhỏ biến mất khi đang ở đầu trang. */}
        <div className={lopVao}>
          <button
            type="button"
            onClick={cuonLenDau}
            aria-label={chu("Lên đầu trang")}
            tabIndex={daCuon ? 0 : -1}
            aria-hidden={!daCuon}
            className={cn(
              "relative grid place-items-center overflow-hidden rounded-full bg-white text-brand shadow-lg ring-2 ring-white transition-all duration-500 hover:-translate-y-0.5 active:scale-90",
              daCuon ? "pointer-events-auto size-11 opacity-100 sm:size-13" : "size-0 opacity-0",
            )}
          >
            <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 size-full -rotate-90">
              <circle cx="24" cy="24" r="22" className="fill-none stroke-line stroke-2" />
              <circle
                ref={vongTienDo}
                cx="24"
                cy="24"
                r="22"
                className="fill-none stroke-brand stroke-2 [stroke-linecap:round]"
                strokeDasharray={CHU_VI}
                strokeDashoffset={CHU_VI}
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
        </div>
      </nav>
    </>
  );
}
