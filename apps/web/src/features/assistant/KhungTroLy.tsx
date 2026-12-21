"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { chuTroLy } from "@kiosk-ai/shared/data";
import { useTroLyStore } from "@kiosk-ai/shared/stores";
import { cn } from "@/lib/cn";
import { coChuot, giamChuyenDong, ID_KHUNG_TRO_LY, ID_NUT_TRO_LY, ID_O_NHAP, ID_TEN } from "./hang-so";

/** Phần nặng (bộ trả lời, tin nhắn, form) tải riêng. CtaNoi gọi trước lúc trình duyệt rảnh, hoặc khi rê chuột / focus vào nút nổi, để lần mở đầu không phải chờ. */
export const taiNoiDungTroLy = () => import("./NoiDungTroLy");
const NoiDungTroLy = dynamic(() => taiNoiDungTroLy().then((m) => m.NoiDungTroLy), { ssr: false, loading: () => <KhungCho /> });

/**
 * Khung Trợ lý Kiosk AI, mở từ nút trợ lý nổi (CtaNoi). Phần khung và đầu khung nhẹ, hiện ngay khi bấm;
 * phần trò chuyện tải sau (đang tải thì hiện khung chờ cùng cỡ, hiệu ứng mở vẫn mượt).
 * - Web: khung nổi ngay trên nút trợ lý, mọc ra từ nút (gốc phải dưới). Mobile: tấm trượt lên từ đáy màn.
 * - Không chặn trang (aria-modal false). Esc, nút thu nhỏ hoặc bấm ra ngoài khung để thu; focus đang ở trong khung thì về nút trợ lý.
 * - Khách để lại số: đầu khung đổi sang chuyên viên phụ trách.
 * Mọi chữ lấy từ CHU_TRO_LY (packages/shared/src/data/tro-ly.ts) qua `chuTroLy()` lúc dựng (chữ đã sửa ở quản trị).
 */
export function KhungTroLy() {
  const mo = useTroLyStore((s) => s.mo);
  const lienHe = useTroLyStore((s) => s.lienHe);
  const tat = useTroLyStore((s) => s.tat);
  const lamMoi = useTroLyStore((s) => s.lamMoi);
  // `hien` trễ `mo` hai khung hình: lần mở đầu (khung vừa dựng ở trạng thái đóng) vẫn chạy hiệu ứng mở.
  const [hien, setHien] = useState(false);
  const [giam] = useState(giamChuyenDong);
  const khung = useRef<HTMLElement>(null);
  const ten = useRef<HTMLHeadingElement>(null);
  const { giaoDien: CHU, chuyenVien: CV } = chuTroLy();

  useEffect(() => {
    let k2 = 0;
    const k1 = requestAnimationFrame(() => {
      k2 = requestAnimationFrame(() => setHien(mo));
    });
    return () => {
      cancelAnimationFrame(k1);
      cancelAnimationFrame(k2);
    };
  }, [mo]);

  // Mở: máy có chuột thì focus ô nhập (phần trò chuyện chưa tải xong thì focus tên khung, tải xong tự chuyển).
  useEffect(() => {
    if (!hien) return;
    const o = document.getElementById(ID_O_NHAP);
    if (o && coChuot()) o.focus({ preventScroll: true });
    else ten.current?.focus({ preventScroll: true });
  }, [hien]);

  // Bấm ra ngoài khung thì thu lại. Chỉ xét pointerdown bắt đầu ngoài khung: kéo chọn chữ từ trong khung ra ngoài không tính.
  useEffect(() => {
    if (!mo) return;
    const bam = (e: PointerEvent) => {
      const k = khung.current;
      const dich = e.target;
      if (!k || !(dich instanceof Element) || k.contains(dich)) return;
      // Nút trợ lý tự bật tắt. Popup mở từ khung (liên hệ, đăng nhập) không làm thu khung. Bấm thanh cuộn của trang: đích là <html>.
      if (dich.closest(`#${ID_NUT_TRO_LY}, dialog, [role="dialog"], [aria-modal="true"]`) || dich === document.documentElement) return;
      const focusTrongKhung = k.contains(document.activeElement);
      tat();
      if (!focusTrongKhung) return;
      // Đợi cú bấm xong: chỗ vừa bấm nhận focus (link, ô nhập) thì để yên, không thì đưa focus về nút trợ lý.
      window.addEventListener(
        "pointerup",
        () =>
          setTimeout(() => {
            const dangFocus = document.activeElement;
            if (!dangFocus || dangFocus === document.body || k.contains(dangFocus)) {
              document.getElementById(ID_NUT_TRO_LY)?.focus({ preventScroll: true });
            }
          }, 0),
        { once: true },
      );
    };
    document.addEventListener("pointerdown", bam);
    return () => document.removeEventListener("pointerdown", bam);
  }, [mo, tat]);

  const thuNho = () => {
    tat();
    document.getElementById(ID_NUT_TRO_LY)?.focus({ preventScroll: true });
  };

  const phim = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      thuNho();
    }
  };

  return (
    <section
      ref={khung}
      id={ID_KHUNG_TRO_LY}
      role="dialog"
      aria-modal="false"
      aria-labelledby={ID_TEN}
      inert={!mo}
      onKeyDown={phim}
      className={cn(
        "z-10 flex flex-col overflow-hidden bg-white shadow-2xl ring-1 shadow-ink/25 ring-line",
        // Mobile: tấm sát đáy, chừa một dải trên để thấy trang và chạm thu lại; đáy chừa vùng an toàn (thanh home iPhone).
        "fixed inset-x-0 bottom-0 h-[calc(100svh-3.5rem)] rounded-t-3xl pb-[env(safe-area-inset-bottom)]",
        // Web: ngay trên nút trợ lý, mép phải thẳng nút. Cao tối đa chừa đầu trang và cụm nút bên dưới.
        "sm:absolute sm:inset-x-auto sm:right-0 sm:bottom-[calc(100%+0.75rem)] sm:h-[min(40rem,calc(100svh-var(--cao-header)-15rem))] sm:w-[26rem] sm:origin-bottom-right sm:rounded-3xl sm:pb-0",
        // Chỉ đổi transform, opacity. Mở: lò xo mềm, visibility bật ngay (để focus được vào ô nhập).
        // Đóng: nhanh hơn, visibility tắt sau cùng nên khung còn thấy đến hết hiệu ứng.
        hien
          ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100 transition-[opacity,translate,scale] duration-380 ease-[cubic-bezier(.22,1,.36,1)] sm:duration-320"
          : cn(
              "pointer-events-none invisible transition-[opacity,translate,scale,visibility] duration-240 ease-[cubic-bezier(.4,0,1,1)] sm:duration-200",
              giam ? "opacity-0" : "translate-y-full sm:translate-y-3 sm:scale-92 sm:opacity-0",
            ),
      )}
    >
      <header className="flex flex-none items-center gap-2.5 bg-brand py-2.5 pr-2.5 pl-1.5 text-white">
        <button
          type="button"
          onClick={thuNho}
          aria-label={CHU.thuNho}
          className="grid size-9 flex-none place-items-center rounded-full transition hover:bg-white/15"
        >
          {/* Mobile: mũi tên xuống (kéo tấm xuống). Web: mũi tên quay lại. */}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-5 -rotate-90 fill-none stroke-current stroke-[2.2] [stroke-linecap:round] [stroke-linejoin:round] sm:rotate-0"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <span key={lienHe ? "cv" : "tl"} className="relative grid size-10 flex-none place-items-center rounded-full bg-white motion-safe:animate-hien-vao">
          {lienHe ? (
            <span aria-hidden="true" className="font-tieu-de text-sm font-bold tracking-wide text-brand">
              {CV.chuVietTat}
            </span>
          ) : (
            <Image src="/images/logo-k.webp" alt="" width={26} height={25} className="size-6.5 object-contain" />
          )}
          <i aria-hidden="true" className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-thanh-cong ring-2 ring-brand" />
        </span>
        <div key={lienHe ? "cv-ten" : "tl-ten"} className="grid min-w-0 flex-1 leading-tight motion-safe:animate-hien-vao">
          <h2 ref={ten} id={ID_TEN} tabIndex={-1} className="truncate text-[0.9375rem] outline-none">
            {lienHe ? CV.hoTen : CHU.ten}
          </h2>
          {lienHe ? (
            <>
              <span className="truncate text-xs text-white/85">{CV.vaiTro}</span>
              <span className="truncate text-[0.6875rem] text-white/75">{CV.trangThai}</span>
            </>
          ) : (
            <span className="text-xs text-white/80">{CHU.trangThai}</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            lamMoi();
            document.getElementById(ID_O_NHAP)?.focus({ preventScroll: true });
          }}
          aria-label={CHU.lamMoi}
          title={CHU.lamMoi}
          className="grid size-9 flex-none place-items-center rounded-full transition hover:bg-white/15"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
            <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7" />
          </svg>
        </button>
      </header>

      <NoiDungTroLy hien={hien} />
    </section>
  );
}

/** Khung chờ cùng bố cục phần trò chuyện, hiện trong lúc tải phần đó (thường rất ngắn vì đã tải trước khi rê chuột). */
function KhungCho() {
  const { giaoDien: CHU } = chuTroLy();
  return (
    <div aria-busy="true" className="flex min-h-0 flex-1 flex-col bg-soft">
      <p className="sr-only">{CHU.dangTai}</p>
      <div aria-hidden="true" className="grid gap-2.5 px-3.5 pt-4">
        {["w-4/5", "w-3/5", "w-2/3"].map((rong) => (
          <span key={rong} className={cn("h-12 rounded-2xl rounded-tl-md border border-line bg-white motion-safe:animate-pulse", rong)} />
        ))}
      </div>
      <div aria-hidden="true" className="mt-auto border-t border-line bg-white px-3 py-2.5">
        <span className="block h-11 rounded-full bg-soft" />
      </div>
    </div>
  );
}
