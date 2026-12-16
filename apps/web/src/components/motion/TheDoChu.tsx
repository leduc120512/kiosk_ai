import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface TheDoChuProps {
  children: ReactNode;
  /** Class của mặt thẻ (nền, viền, đệm, bố cục). */
  className?: string;
  /** Lớp nằm dưới nội dung, cắt theo góc bo của thẻ, vd vạch màu mép trên. */
  lopNen?: ReactNode;
}

/*
 * Nhịp chuyển động chung (chỉ máy có chuột):
 * - Vào (rê chuột tới): chậm, mềm (ease-muot), phần mới vào trễ một nhịp để không chen phần cũ.
 * - Ra (rời chuột): nhanh, gọn (ease-in, không trễ), để thẻ trở lại ngay.
 * Chỉ đổi transform, opacity, clip-path: không đổi bố cục nên không giật.
 */

/**
 * Thẻ "đổ chữ" (thay thẻ nghiêng 3D). Máy có chuột: rê vào thì nền xanh nhạt đổ từ trên xuống, thẻ nhích lên,
 * và `ChuThayLop`, `ChuDoLen` bên trong chạy theo. Máy cảm ứng: thẻ đứng yên.
 * Thuần CSS, render ở server. Vỏ là `group/the` nên phần tử con có thể dùng `group-hover/the:`.
 */
export function TheDoChu({ children, className, lopNen }: TheDoChuProps) {
  return (
    <div
      className={cn(
        "group/the bong-the relative isolate h-full overflow-hidden rounded-3xl transition duration-200 ease-in motion-reduce:transition-none",
        "pointer-fine:hover:-translate-y-1 pointer-fine:hover:border-brand-vien pointer-fine:hover:shadow-xl pointer-fine:hover:shadow-brand/10 pointer-fine:hover:duration-500 pointer-fine:hover:ease-muot",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
        {lopNen}
        <div className="absolute inset-0 origin-top scale-y-0 bg-linear-to-b from-brand-nhat to-brand-nhat/25 transition-transform duration-300 ease-in group-hover/the:scale-y-100 group-hover/the:duration-700 group-hover/the:ease-muot motion-reduce:transition-none" />
      </div>
      {children}
    </div>
  );
}

const CHUYEN = "transition-[translate,opacity,clip-path] motion-reduce:transition-none";
/** Lớp cũ: rút lên trên và mờ đi, bị cắt dần từ đáy lên. Rời chuột thì quay lại sau một nhịp, chờ lớp mới rút đi trước. */
const LOP_RA = cn(
  CHUYEN,
  "duration-300 ease-muot delay-100 [clip-path:inset(0_0_0_0)]",
  "pointer-fine:group-hover/the:-translate-y-3 pointer-fine:group-hover/the:opacity-0 pointer-fine:group-hover/the:[clip-path:inset(0_0_100%_0)] pointer-fine:group-hover/the:duration-200 pointer-fine:group-hover/the:ease-in pointer-fine:group-hover/the:delay-0",
  "pointer-fine:group-focus-within/the:-translate-y-3 pointer-fine:group-focus-within/the:opacity-0 pointer-fine:group-focus-within/the:[clip-path:inset(0_0_100%_0)]",
);
/** Lớp mới: từ hơi cao rơi xuống chỗ, lộ dần từ trên xuống từng dòng (như chữ đổ xuống), vào trễ một nhịp. */
const LOP_VAO = cn(
  CHUYEN,
  "duration-200 ease-in",
  "pointer-fine:-translate-y-2 pointer-fine:opacity-0 pointer-fine:[clip-path:inset(0_0_100%_0)]",
  "pointer-fine:group-hover/the:translate-y-0 pointer-fine:group-hover/the:opacity-100 pointer-fine:group-hover/the:[clip-path:inset(0_0_0_0)] pointer-fine:group-hover/the:duration-700 pointer-fine:group-hover/the:ease-muot pointer-fine:group-hover/the:delay-75",
  "pointer-fine:group-focus-within/the:translate-y-0 pointer-fine:group-focus-within/the:opacity-100 pointer-fine:group-focus-within/the:[clip-path:inset(0_0_0_0)]",
);

/**
 * Hai lớp chữ chồng trong cùng một ô, nên thẻ không đổi chiều cao (cao bằng lớp dài hơn: viết hai lớp dài xấp xỉ nhau).
 * Máy có chuột: rê vào khung `group/the` thì lớp `truoc` rút lên khuất, lớp `sau` đổ xuống thế chỗ.
 * Máy cảm ứng: hai lớp xếp dọc, hiện cả hai; phần nào chỉ dành cho web thì tự ẩn bằng `hidden pointer-fine:block`.
 */
export function ChuThayLop({ truoc, sau }: { truoc: ReactNode; sau: ReactNode }) {
  return (
    <div className="grid pointer-fine:*:[grid-area:1/1]">
      <div className={LOP_RA}>{truoc}</div>
      <div className={LOP_VAO}>{sau}</div>
    </div>
  );
}

/**
 * Phần chữ thêm trong một khung `group/the` (TheDoChu, hoặc hộp tự gắn class `group/the`).
 * Máy có chuột: gập lại, rê chuột vào khung (hoặc Tab bàn phím vào) thì mở ra và đổ lên, đẩy chữ phía trên lên theo.
 * Máy cảm ứng: luôn hiện. Khung nên có chiều cao đủ chỗ cho phần mở ra, để lưới không bị giãn khi rê chuột.
 */
export function ChuDoLen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-in motion-reduce:transition-none pointer-fine:grid-rows-[0fr] pointer-fine:group-hover/the:grid-rows-[1fr] pointer-fine:group-hover/the:duration-700 pointer-fine:group-hover/the:ease-muot pointer-fine:group-focus-within/the:grid-rows-[1fr]">
      <div className="min-h-0 overflow-hidden">
        <div
          className={cn(
            "transition-[translate,opacity] duration-200 ease-in motion-reduce:transition-none",
            "pointer-fine:translate-y-3 pointer-fine:opacity-0 pointer-fine:group-hover/the:translate-y-0 pointer-fine:group-hover/the:opacity-100 pointer-fine:group-hover/the:duration-700 pointer-fine:group-hover/the:ease-muot pointer-fine:group-hover/the:delay-100",
            "pointer-fine:group-focus-within/the:translate-y-0 pointer-fine:group-focus-within/the:opacity-100",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
