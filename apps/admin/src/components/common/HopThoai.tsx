"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import type { KetQua } from "@/lib/kieu";
import { DongThongBao, useHanhDong } from "./ThongBao";
import { NUT_CHINH, NUT_NGUY, NUT_PHU } from "./ui";

interface PropsHop {
  tieuDe: string;
  mo?: React.ReactNode;
  dong: () => void;
  /** Chỉ đóng bằng nút (đang chạy, hoặc nội dung mất là không lấy lại được). */
  khoaDong?: boolean;
  /** Bấm ra ngoài không đóng (form đang gõ dở). Phím Esc và nút X vẫn đóng. */
  giuKhiBamNgoai?: boolean;
  rong?: string;
  /** Ngăn kéo sát mép phải, cao hết màn (form thêm mới). Mặc định là hộp giữa màn. */
  nganKeo?: boolean;
  children: React.ReactNode;
}

/**
 * Hộp thoại dùng chung cho cả trang quản trị (thêm, sửa nhanh, xác nhận). Chỉ vẽ khi đang mở: `{mo ? <HopThoai ...> : null}`.
 * Dùng thẻ <dialog> của trình duyệt nên tự giữ tiêu điểm bên trong, Esc để đóng, trả tiêu điểm về nút đã bấm.
 */
export function HopThoai({ tieuDe, mo, dong, khoaDong = false, giuKhiBamNgoai = false, rong = "max-w-md", nganKeo = false, children }: PropsHop) {
  const hop = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const h = hop.current;
    if (!h || h.open) return;
    h.showModal();
    // Vào thẳng ô đầu của form; hộp không có form thì vào nút đánh dấu data-tieu-diem.
    h.querySelector<HTMLElement>("[data-tieu-diem], form input, form select, form textarea")?.focus();
  }, []);
  return createPortal(
    <dialog
      ref={hop}
      aria-labelledby={`${id}-ten`}
      onCancel={(e) => {
        // Chỉ nghe Esc của chính hộp này: hộp con mở chồng lên, ô chọn tệp bấm Huỷ cũng phát "cancel" lan tới đây.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (!khoaDong) dong();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !khoaDong && !giuKhiBamNgoai) dong();
      }}
      className={`overflow-hidden bg-the p-0 text-ink shadow-the-noi ring-1 ring-line ${
        nganKeo ? "ngan-keo my-0 mr-0 ml-auto h-dvh max-h-dvh w-full max-w-full sm:max-w-md" : `hop-thoai m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-2xl ${rong}`
      }`}
    >
      <div className={`flex flex-col ${nganKeo ? "h-full" : "max-h-[calc(100dvh-2rem)]"}`}>
        <header className={`flex items-start gap-3 px-5 pt-5 ${nganKeo ? "border-b border-line pb-4" : "pb-1"}`}>
          <div className="min-w-0 flex-1">
            <h2 id={`${id}-ten`} className="text-base font-semibold text-ink">
              {tieuDe}
            </h2>
            {mo ? <div className="mt-1 text-sm text-ink-2">{mo}</div> : null}
          </div>
          {khoaDong ? null : (
            <button type="button" onClick={dong} aria-label="Đóng" className="-mt-1 -mr-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-3 transition hover:bg-soft hover:text-ink">
              <BieuTuong ten="x" />
            </button>
          )}
        </header>
        <div className={`cuon-manh min-h-0 overflow-y-auto px-5 pb-5 ${nganKeo ? "flex-1 pt-5" : "pt-3"}`}>{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}

/** Hàng nút cuối hộp thoại: nút phụ trái, nút chính phải (mobile xếp đầy hàng, dễ bấm). */
export function ChanHop({ children }: { children: React.ReactNode }) {
  return <div className="mt-5 flex justify-end gap-2 *:flex-1 sm:*:flex-none">{children}</div>;
}

/**
 * Hỏi lại trước việc khó lấy lại (xoá, khoá, bỏ thay đổi). Nói rõ hậu quả trong `children`.
 * Lỗi hiện ngay trong hộp; xong thì đóng và báo ở góc màn hình.
 */
export function HopXacNhan({ tieuDe, children, nut, nguy = false, lam, dong, sau }: { tieuDe: string; children: React.ReactNode; nut: string; nguy?: boolean; lam: () => Promise<KetQua>; dong: () => void; sau?: () => void }) {
  const { dang, tb, chay } = useHanhDong();
  return (
    <HopThoai tieuDe={tieuDe} dong={dong} khoaDong={dang}>
      <div className="space-y-2 text-sm leading-relaxed text-ink-2">{children}</div>
      <DongThongBao tb={tb} className="mt-3" />
      <ChanHop>
        <button type="button" data-tieu-diem className={NUT_PHU} disabled={dang} onClick={dong}>
          Để sau
        </button>
        <button
          type="button"
          className={nguy ? NUT_NGUY : NUT_CHINH}
          disabled={dang}
          onClick={() =>
            chay(lam, () => {
              dong();
              sau?.();
            })
          }
        >
          {dang ? "Đang làm..." : nut}
        </button>
      </ChanHop>
    </HopThoai>
  );
}
