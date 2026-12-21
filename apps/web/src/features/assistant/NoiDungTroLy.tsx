"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { chuTroLy } from "@kiosk-ai/shared/data";
import { useGiaoDienStore, useTroLyStore } from "@kiosk-ai/shared/stores";
import type { HanhDongTroLy, TinNhanTroLy } from "@kiosk-ai/shared/types";
import { dienMau } from "@kiosk-ai/shared/utils";
import { layDsKenh } from "@/components/layout/kenh-lien-he";
import { cn } from "@/lib/cn";
import { FormSoDienThoai, idOSo } from "./FormSoDienThoai";
import { coChuot, giamChuyenDong, ID_O_NHAP, ID_TEN, laMobile } from "./hang-so";
import { guiCauHoi, moFormSo } from "./tro-ly";

/** Hiệu ứng tin nhắn khi mở khung: mỗi bong bóng mờ dần và nhích lên 0,5rem, lần lượt từng cái, gợi ý hiện sau cùng. */
const HIEN_DAN: Keyframe[] = [
  { opacity: 0, transform: "translateY(0.5rem)" },
  { opacity: 1, transform: "none" },
];

/**
 * Phần trò chuyện của Trợ lý Kiosk AI (tải sau, khi mở khung lần đầu): tin nhắn, form để lại số, gợi ý, ô hỏi, các kênh liên hệ.
 * `hien`: khung đang mở (đã qua khung hình đầu), để chạy hiệu ứng mở và cuộn đúng chỗ.
 */
export function NoiDungTroLy({ hien }: { hien: boolean }) {
  const tinNhan = useTroLyStore((s) => s.tinNhan);
  const dangTraLoi = useTroLyStore((s) => s.dangTraLoi);
  const chuyenVienSoan = useTroLyStore((s) => s.chuyenVienSoan);
  const daChuyen = useTroLyStore((s) => s.lienHe !== null);
  const tat = useTroLyStore((s) => s.tat);
  const batLienHe = useGiaoDienStore((s) => s.batLienHe);
  const [nhap, setNhap] = useState("");
  const ds = useRef<HTMLDivElement>(null);
  const oNhap = useRef<HTMLInputElement>(null);
  const truoc = useRef({ soTin: tinNhan.length, dangTraLoi, chuyenVienSoan });
  const { giaoDien: CHU, chuyenVien: CV } = chuTroLy();

  // Vừa tải xong mà khung đang mở, focus còn ở tên khung: máy có chuột thì chuyển vào ô nhập.
  useEffect(() => {
    const dangFocus = document.activeElement;
    if (useTroLyStore.getState().mo && coChuot() && (dangFocus === document.body || dangFocus?.id === ID_TEN)) {
      oNhap.current?.focus({ preventScroll: true });
    }
  }, []);

  // Mở khung: chưa hỏi gì thì về đầu (thấy trọn tin chào), đã hỏi đáp thì xuống cuối. Chạy trước khi vẽ để không giật.
  useLayoutEffect(() => {
    const d = ds.current;
    if (!d || !hien) return;
    const daHoi = useTroLyStore.getState().tinNhan.some((t) => t.vaiTro !== "tro-ly");
    d.scrollTop = daHoi ? d.scrollHeight : 0;
  }, [hien]);

  // Mở khung: các tin đang thấy hiện lần lượt, gợi ý sau cùng. Giảm chuyển động thì chỉ khung mờ dần, tin hiện luôn.
  useEffect(() => {
    const d = ds.current;
    if (!d || !hien || giamChuyenDong()) return;
    const tren = d.scrollTop;
    const duoi = tren + d.clientHeight;
    const dangThay = [...d.querySelectorAll<HTMLElement>(":scope > ol > li")].filter(
      (li) => li.offsetTop + li.offsetHeight > tren && li.offsetTop < duoi,
    );
    const goiY = d.querySelector<HTMLElement>("[data-goi-y]");
    const muc = goiY ? [...dangThay, goiY] : dangThay;
    const hieuUng = muc.map((el, i) =>
      el.animate(HIEN_DAN, { duration: 320, delay: 110 + i * 75, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }),
    );
    return () => hieuUng.forEach((h) => h.cancel());
  }, [hien]);

  // Có tin mới (hoặc dấu đang soạn): cuộn cho thấy tin mới. Tin dài hơn khung thì dừng ở đầu tin để đọc từ đầu.
  // Tin mới có form để lại số: đưa focus vào ô số điện thoại.
  useEffect(() => {
    const d = ds.current;
    const cu = truoc.current;
    truoc.current = { soTin: tinNhan.length, dangTraLoi, chuyenVienSoan };
    const coTinMoi = tinNhan.length > cu.soTin;
    // Bắt đầu lại: về đầu, thấy trọn tin chào.
    if (d && tinNhan.length < cu.soTin) {
      d.scrollTop = 0;
      return;
    }
    if (!d || (!coTinMoi && cu.dangTraLoi === dangTraLoi && cu.chuyenVienSoan === chuyenVienSoan)) return;
    const cuoi = d.querySelector<HTMLElement>(":scope > ol > li:last-child");
    const dai = cuoi && cuoi.offsetHeight > d.clientHeight - 32;
    d.scrollTo({ top: dai ? cuoi.offsetTop - 12 : d.scrollHeight, behavior: giamChuyenDong() ? "auto" : "smooth" });
    const moi = tinNhan.at(-1);
    if (coTinMoi && moi?.form && !moi.form.daGui) document.getElementById(idOSo(moi.id))?.focus({ preventScroll: true });
  }, [tinNhan, dangTraLoi, chuyenVienSoan]);

  const gui = (cauHoi: string) => {
    if (!cauHoi.trim() || useTroLyStore.getState().dangTraLoi) return;
    setNhap("");
    guiCauHoi(cauHoi);
  };

  const nopForm = (e: FormEvent) => {
    e.preventDefault();
    gui(nhap);
  };

  /** Nút trong câu trả lời: link thì đi trang (mobile thu khung cho thấy trang), "để lại số" thì mở form ngay trong khung. */
  const lamHanhDong = (h: HanhDongTroLy, t: TinNhanTroLy) => {
    if (h.kieu === "lien-he") moFormSo(h.nhan, t.chuDe);
    else if (laMobile()) tat();
  };

  const cuoi = tinNhan.at(-1);
  // Gợi ý theo tin cuối của trợ lý hoặc chuyên viên. Đang có form chưa gửi thì thôi, để khách tập trung vào form.
  const goiY =
    !dangTraLoi && (cuoi?.vaiTro === "tro-ly" || cuoi?.vaiTro === "chuyen-vien") && !(cuoi.form && !cuoi.form.daGui) ? cuoi.goiY : undefined;

  return (
    <>
      {/* Lenis không cuộn hộ vùng này (data-lenis-prevent): lăn chuột cuộn tin nhắn, không cuộn trang. */}
      <div
        ref={ds}
        role="log"
        aria-live="polite"
        aria-label={CHU.cuocTroChuyen}
        data-lenis-prevent
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain bg-soft px-3.5 pt-4 pb-3"
      >
        <ol className="grid gap-2.5">
          {tinNhan.map((t, i) => (
            <TinNhan
              key={t.id}
              t={t}
              hienTen={t.vaiTro !== tinNhan[i - 1]?.vaiTro}
              tenTroLy={daChuyen ? CHU.tenNgan : CHU.ten}
              onHanhDong={lamHanhDong}
            />
          ))}
          {chuyenVienSoan ? <DangSoan ten={CV.tenGoi} chu={dienMau(CV.dangSoan, { tenGoi: CV.tenGoi })} chuyenVien /> : null}
          {dangTraLoi ? <DangSoan ten={daChuyen ? CHU.tenNgan : CHU.ten} chu={CHU.dangNghi} /> : null}
        </ol>
        {goiY?.length ? (
          <div data-goi-y role="group" aria-label={CHU.goiY} className="mt-3 flex flex-wrap gap-1.5 motion-safe:animate-hien-vao">
            {goiY.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => gui(g)}
                className="rounded-full border border-brand-vien bg-white px-3 py-1.5 text-left text-[0.8125rem] leading-snug text-brand transition hover:border-brand hover:bg-brand-nhat"
              >
                {g}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <form onSubmit={nopForm} className="flex flex-none items-center gap-2 border-t border-line bg-white px-3 py-2.5">
        <label htmlFor={ID_O_NHAP} className="sr-only">
          {CHU.nhanONhap}
        </label>
        {/* Mobile cỡ chữ 1rem: nhỏ hơn thì Safari tự phóng to trang khi gõ. */}
        <input
          ref={oNhap}
          id={ID_O_NHAP}
          value={nhap}
          onChange={(e) => setNhap(e.target.value)}
          maxLength={300}
          autoComplete="off"
          enterKeyHint="send"
          placeholder={dangTraLoi ? CHU.dangNghi : CHU.oNhap}
          className="min-h-11 min-w-0 flex-1 rounded-full bg-soft px-4 text-base text-ink placeholder:text-mute sm:text-sm"
        />
        <button
          type="submit"
          aria-label={CHU.gui}
          disabled={!nhap.trim() || dangTraLoi}
          className="grid size-11 flex-none place-items-center rounded-full bg-brand text-white transition hover:bg-brand-dam disabled:bg-cham"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>

      {/* Các kênh liên hệ của cụm nút nổi: gọi, Zalo, Messenger, đặt lịch. Kênh chưa có số thì mở popup liên hệ. */}
      <div className="flex flex-none items-center justify-between gap-2 border-t border-line bg-white px-3.5 py-2">
        <span className="text-xs text-mute">{CHU.kenhKhac}</span>
        <ul className="flex gap-1.5">
          {layDsKenh().map((k) => {
            const lop = cn("grid size-8 place-items-center rounded-full shadow-sm transition hover:-translate-y-0.5", k.mauNen);
            const icon = k.icon(k.lopIconNho);
            return (
              <li key={k.nhan}>
                {k.href ? (
                  <a href={k.href} target={k.href.startsWith("http") ? "_blank" : undefined} rel="noopener" aria-label={k.nhan} title={k.nhan} className={lop}>
                    {icon}
                  </a>
                ) : (
                  <button type="button" onClick={batLienHe} aria-label={k.nhan} title={k.nhan} className={lop}>
                    {icon}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

const LOP_NUT_HANH_DONG =
  "inline-flex min-h-8 items-center gap-1 rounded-full bg-brand-nhat px-3 text-[0.8125rem] font-semibold text-brand transition hover:bg-brand hover:text-white";

/** Ảnh đại diện chữ của chuyên viên (không dùng ảnh thật). */
function AvatarChuyenVien({ className }: { className?: string }) {
  const { chuyenVien: CV } = chuTroLy();
  return (
    <span
      aria-hidden="true"
      className={cn("grid flex-none place-items-center rounded-full bg-brand font-tieu-de font-bold tracking-wide text-white", className)}
    >
      {CV.chuVietTat}
    </span>
  );
}

/**
 * Một tin nhắn. Khách bên phải. Trợ lý, chuyên viên bên trái, có nhãn tên ở tin đầu mỗi lượt ("Trợ lý AI", "Ngọc Ánh").
 * Dòng hệ thống (chuyển chuyên viên) nằm giữa.
 */
function TinNhan({
  t,
  hienTen,
  tenTroLy,
  onHanhDong,
}: {
  t: TinNhanTroLy;
  hienTen: boolean;
  tenTroLy: string;
  onHanhDong: (h: HanhDongTroLy, t: TinNhanTroLy) => void;
}) {
  if (t.vaiTro === "nguoi-dung") {
    return (
      <li className="grid justify-items-end motion-safe:animate-hien-vao">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-sm leading-relaxed break-words text-white">{t.doan.join(" ")}</p>
      </li>
    );
  }
  if (t.vaiTro === "he-thong") {
    return (
      <li className="my-1 flex items-center gap-2.5 text-[0.75rem] text-mute motion-safe:animate-hien-vao">
        <i aria-hidden="true" className="h-px flex-1 bg-line" />
        <span className="flex items-center gap-1.5 text-center">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 flex-none fill-none stroke-thanh-cong stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {t.doan.join(" ")}
        </span>
        <i aria-hidden="true" className="h-px flex-1 bg-line" />
      </li>
    );
  }

  const laChuyenVien = t.vaiTro === "chuyen-vien";
  const { chuyenVien: CV } = chuTroLy();
  return (
    <li className="grid justify-items-start gap-1.5 motion-safe:animate-hien-vao">
      {hienTen ? (
        <span className="ml-1 flex items-center gap-1.5 font-tieu-de text-xs font-medium text-mute">
          {laChuyenVien ? <AvatarChuyenVien className="size-5 text-[0.5625rem]" /> : null}
          {laChuyenVien ? CV.tenGoi : tenTroLy}
        </span>
      ) : null}
      <div
        className={cn(
          "max-w-[90%] rounded-2xl rounded-tl-md border px-3.5 py-2.5 text-sm leading-relaxed text-ink",
          laChuyenVien ? "border-brand-vien bg-brand-nhat" : "border-line bg-white",
          t.form && "w-[90%]",
        )}
      >
        {t.doan.map((d, i) => (
          <p key={i} className={i ? "mt-1.5" : undefined}>
            {d}
          </p>
        ))}
        {t.danhSach?.length ? (
          <ul className="mt-1.5 grid list-disc gap-1 pl-4.5 marker:text-brand">
            {t.danhSach.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : null}
        {t.ket ? <p className="mt-1.5">{t.ket}</p> : null}
        {t.form ? <FormSoDienThoai id={t.id} form={t.form} /> : null}
      </div>
      {t.hanhDong?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {t.hanhDong.map((h) =>
            h.kieu === "link" ? (
              <Link key={h.nhan} href={h.duongDan} onClick={() => onHanhDong(h, t)} className={LOP_NUT_HANH_DONG}>
                {h.nhan}
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-none stroke-current stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </Link>
            ) : (
              <button key={h.nhan} type="button" onClick={() => onHanhDong(h, t)} className={LOP_NUT_HANH_DONG}>
                {h.nhan}
              </button>
            ),
          )}
        </div>
      ) : null}
    </li>
  );
}

/** Đang soạn: ba chấm nhảy kèm chữ ("Đang suy nghĩ...", "Ngọc Ánh đang soạn tin..."). */
function DangSoan({ ten, chu, chuyenVien = false }: { ten: string; chu: string; chuyenVien?: boolean }) {
  return (
    <li className="grid justify-items-start gap-1.5 motion-safe:animate-hien-vao">
      <span className="ml-1 flex items-center gap-1.5 font-tieu-de text-xs font-medium text-mute">
        {chuyenVien ? <AvatarChuyenVien className="size-5 text-[0.5625rem]" /> : null}
        {ten}
      </span>
      <div
        className={cn(
          "flex items-center gap-2 rounded-2xl rounded-tl-md border px-3.5 py-2.5",
          chuyenVien ? "border-brand-vien bg-brand-nhat" : "border-line bg-white",
        )}
      >
        <span aria-hidden="true" className="flex items-center gap-1">
          {[0, 150, 300].map((tre) => (
            <i key={tre} className="size-1.5 rounded-full bg-mute motion-safe:animate-bounce" style={{ animationDelay: `${tre}ms` }} />
          ))}
        </span>
        <span className="text-xs text-mute">{chu}</span>
      </div>
    </li>
  );
}
