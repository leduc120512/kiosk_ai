import { cn } from "@/lib/cn";

/** Hình tam giác phát video, lệch phải một chút cho cân mắt trong ô tròn. */
export function NetPhat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("flex-none fill-current", className)}>
      <path d="M8 5.6v12.8a1 1 0 0 0 1.52.86l10.4-6.4a1 1 0 0 0 0-1.72l-10.4-6.4A1 1 0 0 0 8 5.6z" />
    </svg>
  );
}
