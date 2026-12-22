import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** "trang", "vien-toi": dùng trên nền tối. */
type KieuNut = "dac" | "vien" | "trang" | "vien-toi";

const LOP_KIEU: Record<KieuNut, string> = {
  dac: "bg-ink text-white hover:bg-ink/90",
  vien: "border border-line bg-white text-ink",
  trang: "bg-white text-ink",
  "vien-toi": "border border-white/30 text-white hover:bg-white/10",
};

/** Class của nút, cho chỗ phải dùng <a> thường (link sang trang quản trị là app khác). */
export const lopNut = (kieu: KieuNut, className?: string) =>
  cn(
    // active:scale: chạm trên điện thoại thì nút lún nhẹ (hover chỉ chạy ở máy có chuột).
    "inline-flex min-h-11 items-center justify-center rounded-full px-5 font-tieu-de text-sm font-medium transition hover:-translate-y-0.25 hover:shadow-md active:scale-[0.97]",
    LOP_KIEU[kieu],
    className,
  );

interface NutLienKetProps {
  href: string;
  children: ReactNode;
  kieu?: KieuNut;
  className?: string;
}

export function NutLienKet({ href, children, kieu = "dac", className }: NutLienKetProps) {
  return (
    // Link tới một khối ("#...") không cần tải sẵn trang: CuonMuot chặn lại để cuộn hoặc mở popup.
    <Link href={href} prefetch={href.includes("#") ? false : undefined} className={lopNut(kieu, className)}>
      {children}
    </Link>
  );
}

interface NutBamProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  kieu?: KieuNut;
}

export function NutBam({ kieu = "dac", className, type = "button", ...conLai }: NutBamProps) {
  return <button type={type} className={lopNut(kieu, className)} {...conLai} />;
}
