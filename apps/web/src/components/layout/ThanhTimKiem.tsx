"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useGiaoDienStore } from "@kiosk-ai/shared/stores";
import { layGoiYTim, linkTim } from "@/features/search/goi-y";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

const NET_KINH_LUP = (
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </>
);

/**
 * Nút kính lúp ở header. Bấm vào thì bảng tìm kiếm THẢ XUỐNG ngay dưới header (rộng hết màn),
 * phần trang phía dưới tối mờ. Trong bảng: ô tìm lớn, gợi ý "Tìm nhiều".
 * Đóng: phím Esc, bấm vào vùng tối, hoặc bấm lại nút (lúc mở nút thành dấu X).
 * Gửi hoặc bấm một gợi ý: sang trang /tim-kiem, trang mới hiện ra thì bảng mới đóng.
 * Bảng và vùng tối render qua portal ra <body> để xếp lớp độc lập với header.
 * Top bằng chiều cao header (--cao-header).
 */
export function ThanhTimKiem() {
  const [mo, setMo] = useState(false);
  const [tuKhoa, setTuKhoa] = useState("");
  const o = useRef<HTMLInputElement>(null);
  const nutMo = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const [dangTim, chuyenTrang] = useTransition();
  const choDong = useRef(false);
  const moMenu = useGiaoDienStore((s) => s.moMenuMobile);
  const datMenu = useGiaoDienStore((s) => s.datMenuMobile);
  // Portal chỉ gắn sau khi chạy trên trình duyệt (server không có document.body).
  const [daGan, setDaGan] = useState(false);
  useEffect(() => setDaGan(true), []);

  // Menu mobile và bảng tìm kiếm nằm cùng chỗ: mở cái này thì đóng cái kia.
  useEffect(() => {
    if (moMenu) setMo(false);
  }, [moMenu]);

  useEffect(() => {
    if (!mo) return;
    // Chờ bảng thả xuống một nhịp rồi mới đặt con trỏ vào ô.
    const hen = setTimeout(() => o.current?.focus(), 150);
    const phim = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMo(false);
        nutMo.current?.focus();
      }
    };
    document.addEventListener("keydown", phim);
    return () => {
      clearTimeout(hen);
      document.removeEventListener("keydown", phim);
    };
  }, [mo]);

  useEffect(() => {
    if (dangTim || !choDong.current) return;
    choDong.current = false;
    setMo(false);
  }, [dangTim]);

  function sangTrangTim(q: string) {
    choDong.current = true;
    chuyenTrang(() => router.push(linkTim(q)));
  }

  function tim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = tuKhoa.trim();
    if (!q) return o.current?.focus();
    sangTrangTim(q);
  }

  return (
    <>
      <button
        ref={nutMo}
        type="button"
        aria-label={mo ? chu("Đóng tìm kiếm") : chu("Tìm kiếm")}
        aria-expanded={mo}
        aria-controls="thanh-tim-kiem"
        onClick={() => {
          datMenu(false);
          setMo((v) => !v);
        }}
        className={cn(
          "grid size-10 flex-none place-items-center rounded-full border transition",
          mo ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:bg-soft",
        )}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
          {mo ? <path d="M6 6l12 12M18 6L6 18" /> : NET_KINH_LUP}
        </svg>
      </button>

      {daGan &&
        createPortal(
          <>
            {/* Vùng tối phía dưới bảng: bấm vào để đóng. */}
            <div
              aria-hidden="true"
              onClick={() => setMo(false)}
              className={cn(
                "fixed inset-x-0 top-(--cao-header) bottom-0 z-20 bg-ink/45 transition-opacity duration-300",
                mo ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            />

            <div
              id="thanh-tim-kiem"
              role="search"
              inert={!mo}
              className={cn(
                "fixed inset-x-0 top-(--cao-header) z-30 border-b border-line bg-white shadow-2xl shadow-ink/10",
                // Thả xuống: lộ dần từ mép trên bằng clip-path, kèm trượt nhẹ.
                "transition-[clip-path,translate,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
                mo
                  ? "translate-y-0 opacity-100 [clip-path:inset(0_0_0_0)]"
                  : "pointer-events-none -translate-y-2 opacity-0 [clip-path:inset(0_0_100%_0)]",
              )}
            >
              <div className="khung grid gap-5 py-5 sm:gap-6 sm:py-7">
                <form onSubmit={tim} className="flex items-center gap-2">
                  <label className="relative flex-1">
                    <span className="sr-only">{chu("Từ khoá tìm kiếm")}</span>
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 fill-none stroke-mute stroke-2 [stroke-linecap:round] sm:left-5"
                    >
                      {NET_KINH_LUP}
                    </svg>
                    <input
                      ref={o}
                      type="search"
                      value={tuKhoa}
                      onChange={(e) => setTuKhoa(e.target.value)}
                      placeholder={chu("Bạn muốn tìm gì? Giải pháp, tin tức, vị trí tuyển dụng...")}
                      className="h-12 w-full rounded-full border border-line bg-soft pr-4 pl-11 text-base text-ink placeholder:text-mute focus:border-brand focus:bg-white focus:ring-[0.1875rem] focus:ring-brand/15 focus:outline-none sm:h-14 sm:pl-13 sm:text-lg"
                    />
                  </label>
                  <button
                    type="submit"
                    aria-busy={dangTim}
                    className="h-12 flex-none rounded-full bg-brand px-5 text-sm font-medium text-white transition hover:bg-brand/90 sm:h-14 sm:px-8 sm:text-base"
                  >
                    {dangTim ? chu("Đang tìm") : chu("Tìm")}
                  </button>
                </form>

                <div
                  className={cn(
                    "grid content-start gap-2.5 transition duration-500",
                    mo ? "translate-y-0 opacity-100 delay-150" : "-translate-y-1 opacity-0",
                  )}
                >
                  <p className="text-xs font-semibold tracking-[0.12em] text-mute uppercase">{chu("Tìm nhiều")}</p>
                  <div className="flex flex-wrap gap-2">
                    {layGoiYTim().map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setTuKhoa(g);
                          sangTrangTim(g);
                        }}
                        className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-txt transition hover:border-brand hover:bg-brand-nhat hover:text-brand"
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
