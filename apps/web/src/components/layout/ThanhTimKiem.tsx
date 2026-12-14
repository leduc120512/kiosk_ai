"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { cn } from "@/lib/cn";

const GOI_Y = ["Trợ lý AI", "Kiosk tự phục vụ", "AI đọc chứng từ", "Chatbot Zalo", "Tuyển dụng"];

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
 * Chưa có trang kết quả: gửi thì báo "đang phát triển".
 * Bảng và vùng tối render qua portal ra <body>: header có backdrop-blur, mà backdrop-filter biến header thành
 * khối chứa của phần tử `fixed` bên trong, nên để trong header thì vùng tối không phủ được trang.
 * Top bằng chiều cao header (h-16, md:h-19).
 */
export function ThanhTimKiem() {
  const [mo, setMo] = useState(false);
  const [tuKhoa, setTuKhoa] = useState("");
  const o = useRef<HTMLInputElement>(null);
  const nutMo = useRef<HTMLButtonElement>(null);
  const hienThongBao = useGiaoDienStore((s) => s.hienThongBao);
  // Portal chỉ gắn sau khi chạy trên trình duyệt (server không có document.body).
  const [daGan, setDaGan] = useState(false);
  useEffect(() => setDaGan(true), []);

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

  function tim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = tuKhoa.trim();
    if (!q) return o.current?.focus();
    hienThongBao(`Tìm kiếm "${q}" đang được phát triển, mời bạn quay lại sau.`);
  }

  return (
    <>
      <button
        ref={nutMo}
        type="button"
        aria-label={mo ? "Đóng tìm kiếm" : "Tìm kiếm"}
        aria-expanded={mo}
        aria-controls="thanh-tim-kiem"
        onClick={() => setMo((v) => !v)}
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
                "fixed inset-x-0 top-16 bottom-0 z-20 bg-ink/40 backdrop-blur-[0.125rem] transition-opacity duration-300 md:top-19",
                mo ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            />

            <div
              id="thanh-tim-kiem"
              role="search"
              inert={!mo}
              className={cn(
                "fixed inset-x-0 top-16 z-30 border-b border-line bg-white shadow-2xl shadow-ink/10 md:top-19",
                // Thả xuống: lộ dần từ mép trên bằng clip-path, kèm trượt nhẹ.
                "transition-[clip-path,translate,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
                mo
                  ? "translate-y-0 opacity-100 [clip-path:inset(0_0_0_0)]"
                  : "pointer-events-none -translate-y-2 opacity-0 [clip-path:inset(0_0_100%_0)]",
              )}
            >
              <div className="khung grid gap-5 py-5 md:gap-6 md:py-7">
                <form onSubmit={tim} className="flex items-center gap-2">
                  <label className="relative flex-1">
                    <span className="sr-only">Từ khoá tìm kiếm</span>
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 fill-none stroke-mute stroke-2 [stroke-linecap:round] md:left-5"
                    >
                      {NET_KINH_LUP}
                    </svg>
                    <input
                      ref={o}
                      type="search"
                      value={tuKhoa}
                      onChange={(e) => setTuKhoa(e.target.value)}
                      placeholder="Bạn muốn tìm gì? Giải pháp, tin tức, vị trí tuyển dụng..."
                      className="h-12 w-full rounded-full border border-line bg-soft pr-4 pl-11 text-base text-ink placeholder:text-mute focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/15 focus:outline-none md:h-14 md:pl-13 md:text-lg"
                    />
                  </label>
                  <button
                    type="submit"
                    className="h-12 flex-none rounded-full bg-brand px-5 text-sm font-medium text-white transition hover:bg-brand/90 md:h-14 md:px-8 md:text-base"
                  >
                    Tìm
                  </button>
                </form>

                <div
                  className={cn(
                    "grid content-start gap-2.5 transition duration-500",
                    mo ? "translate-y-0 opacity-100 delay-150" : "-translate-y-1 opacity-0",
                  )}
                >
                  <p className="text-xs font-semibold tracking-[0.12em] text-mute uppercase">Tìm nhiều</p>
                  <div className="flex flex-wrap gap-2">
                    {GOI_Y.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setTuKhoa(g);
                          o.current?.focus();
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
