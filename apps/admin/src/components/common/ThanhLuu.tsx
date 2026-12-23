"use client";

import { useEffect, useRef } from "react";
import { VaoDauTrang } from "@/components/layout/VaoDauTrang";
import { NHAN_TIM, NHAN_VANG, NHAN_XANH, NUT_CHINH, NUT_PHU } from "./ui";

export type TrangThaiLuu = "chua-luu" | "nhap" | "da-xuat-ban";

const NHAN: Record<TrangThaiLuu, { ten: string; cls: string }> = {
  "chua-luu": { ten: "Chưa lưu", cls: NHAN_VANG },
  nhap: { ten: "Bản nháp", cls: NHAN_TIM },
  "da-xuat-ban": { ten: "Đã xuất bản", cls: NHAN_XANH },
};

/** Nhãn trạng thái lưu, cùng chữ và màu ở mọi màn sửa. */
export function NhanLuu({ tt, dem }: { tt: TrangThaiLuu; dem?: string }) {
  return (
    <span className={`${NHAN[tt].cls} whitespace-nowrap`}>
      {NHAN[tt].ten}
      {dem ? ` · ${dem}` : ""}
    </span>
  );
}

interface Nut {
  lam: () => void;
  /** Đang không có gì để làm thì tắt nút. */
  tat?: boolean;
}

interface Props {
  /** null: chưa có gì để báo (vd bài mới chưa gõ). */
  tt: TrangThaiLuu | null;
  dem?: string;
  dang: boolean;
  /** Chỗ không có bản nháp: bấm lưu là web đổi ngay, phải ghi rõ. */
  webNgay?: boolean;
  /** Số ô đang sai: khoá mọi nút lưu (Lưu nháp, Xuất bản, Lưu), hiện nút đưa tới ô sai đầu tiên. */
  soLoi?: number;
  toiLoi?: () => void;
  bo?: Nut;
  luuNhap?: Nut;
  xuatBan?: Nut;
  /** Dữ liệu nội bộ hoặc không có bản nháp: một nút Lưu. */
  luu?: Nut;
  children?: React.ReactNode;
}

/** Ctrl+S (máy Mac: Command+S) là lưu ở mọi màn sửa, thay cho hộp "Lưu trang" của trình duyệt. Không bao giờ tự xuất bản bản nháp. */
function usePhimLuu(nut: Nut | undefined, dang: boolean, toiLoi: (() => void) | undefined) {
  const moi = useRef({ nut, dang, toiLoi });
  useEffect(() => {
    moi.current = { nut, dang, toiLoi };
  });
  useEffect(() => {
    const bam = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "s" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const { nut: n, dang: d, toiLoi: toi } = moi.current;
      // Đang mở hộp thoại thì thôi: phím lưu là của màn phía sau.
      if (n && !n.tat && !d && !document.querySelector("dialog[open]")) (toi ?? n.lam)();
    };
    window.addEventListener("keydown", bam);
    return () => window.removeEventListener("keydown", bam);
  }, []);
}

/**
 * Thanh lưu dùng chung cho mọi màn sửa, nằm ở góc trên bên phải: nhãn trạng thái, rồi các nút theo đúng một thứ tự
 * (Bỏ thay đổi, Lưu nháp, Xuất bản) hoặc một nút Lưu. `children`: việc khác của màn đó (menu ba chấm).
 */
export function ThanhLuu(p: Props) {
  return (
    <VaoDauTrang>
      <CacNutLuu {...p} />
    </VaoDauTrang>
  );
}

/** Phần ruột của thanh lưu, dùng thẳng khi đã đứng sẵn ở đầu trang. */
export function CacNutLuu({ tt, dem, dang, webNgay = false, soLoi = 0, toiLoi, bo, luuNhap, xuatBan, luu, children }: Props) {
  // Còn ô sai: phím lưu đưa tới ô đó, không gửi gì.
  usePhimLuu(luuNhap ?? luu, dang, soLoi ? toiLoi : undefined);
  return (
    <>
      {webNgay ? <span className="text-xs text-ink-3">{xuatBan ? "Xuất bản là web đổi ngay" : "Lưu là web đổi ngay"}</span> : null}
      {soLoi ? (
        <button type="button" onClick={toiLoi} className="rounded-full bg-loi-nhat px-2.5 py-1 text-xs font-semibold text-loi hover:underline">
          {soLoi} ô chưa đúng<span className="hidden sm:inline">, bấm để tới ô đó</span>
        </button>
      ) : null}
      {tt ? <NhanLuu tt={tt} dem={dem} /> : null}
      {bo ? (
        <button type="button" className={NUT_PHU} disabled={dang || bo.tat} aria-label="Bỏ thay đổi" onClick={bo.lam}>
          <span>
            Bỏ<span className="hidden sm:inline"> thay đổi</span>
          </span>
        </button>
      ) : null}
      {luuNhap ? (
        <button type="button" className={`${NUT_PHU} ${luuNhap.tat ? "max-sm:hidden" : ""}`} disabled={dang || luuNhap.tat || soLoi > 0} title="Lưu nháp (Ctrl + S)" aria-keyshortcuts="Control+S" onClick={luuNhap.lam}>
          Lưu nháp
        </button>
      ) : null}
      {xuatBan ? (
        <button type="button" className={NUT_CHINH} disabled={dang || xuatBan.tat || soLoi > 0} onClick={xuatBan.lam}>
          {dang ? "Đang lưu..." : "Xuất bản"}
        </button>
      ) : null}
      {luu ? (
        <button type="button" className={NUT_CHINH} disabled={dang || luu.tat || soLoi > 0} title="Lưu (Ctrl + S)" aria-keyshortcuts="Control+S" onClick={luu.lam}>
          {dang ? "Đang lưu..." : "Lưu"}
        </button>
      ) : null}
      {children}
    </>
  );
}
