import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type KieuNut = "dac" | "vien";

const lopNut = (kieu: KieuNut, className?: string) =>
  cn(
    "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition hover:-translate-y-0.25 hover:shadow-md",
    kieu === "dac" ? "bg-ink text-white hover:bg-ink/90" : "border border-line bg-white text-ink",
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
