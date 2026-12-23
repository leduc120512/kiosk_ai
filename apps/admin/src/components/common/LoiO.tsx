"use client";

import { createContext, useContext } from "react";
import { MO_TA_NEN, TIEU_DE_NEN, type LoiO as BangLoi } from "@kiosk-ai/shared/schema";

/** Câu báo của từng ô trong form đang mở, khoá là đường tới ô ("menuChinh.2.duongDan"). */
export const LoiTheoO = createContext<BangLoi>({});

/** Cảnh báo vàng của từng ô, cùng kiểu khoá: không phải lỗi, không khoá nút nào. */
export const NhacTheoO = createContext<BangLoi>({});

/** Câu báo của ô `duong` (undefined: ô đạt hoặc form không kiểm từng ô). */
export function useLoiO(duong: string | undefined): string | undefined {
  const ds = useContext(LoiTheoO);
  return duong ? ds[duong] : undefined;
}

/** Dòng báo đỏ ngay dưới ô. */
export function LoiO({ id, chu }: { id?: string; chu?: string }) {
  return chu ? (
    <p id={id} role="alert" className="mt-1 text-xs text-loi">
      {chu}
    </p>
  ) : null;
}

/** Dòng cảnh báo vàng dưới ô `duong` (không có thì không hiện). */
export function NhacO({ duong }: { duong?: string }) {
  const ds = useContext(NhacTheoO);
  const chu = duong ? ds[duong] : undefined;
  return chu ? (
    <p role="status" className="mt-1 text-xs text-warn">
      {chu}
    </p>
  ) : null;
}

/** Nhắc vàng: tiêu đề, mô tả dài hơn chỗ Google hiện. Không chặn. */
export function NhacDai({ la, chu }: { la: "tieu-de" | "mo-ta"; chu: string }) {
  const nen = la === "tieu-de" ? TIEU_DE_NEN : MO_TA_NEN;
  const so = chu.trim().length;
  if (so <= nen) return null;
  return (
    <p role="status" className="mt-1 text-xs text-warn">
      {la === "tieu-de" ? "Tiêu đề" : "Mô tả"} dài {so} ký tự, Google thường cắt sau khoảng {nen}.
    </p>
  );
}

/** Đưa con trỏ tới ô sai đầu tiên đang hiện trong phần nội dung. */
export function toiOSai() {
  const o = [...document.querySelectorAll<HTMLElement>("#noi-dung-chinh [aria-invalid=true], #noi-dung-chinh [role=alert]")].find((x) => x.getClientRects().length);
  o?.scrollIntoView({ block: "center" });
  o?.focus({ preventScroll: true });
}
