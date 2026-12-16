import { cn } from "@/lib/cn";

/** Nét biểu tượng theo thứ tự bước: khảo sát (kính lúp + tài liệu), huấn luyện (chip AI), vận hành (biểu đồ đi lên). */
const NET_BUOC = [
  '<path d="M5 3h8l4 4v5"/><path d="M13 3v4h4M8 9h4M8 13h2"/><circle cx="15.5" cy="16.5" r="3.5"/><path d="M18 19l3 3M5 3v18h6"/>',
  '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  '<path d="M3 20h18M6 16v-4M11 16V8M16 16v-6"/><path d="M4 9l6-5 4 3 6-4"/><path d="M17 3h3v3"/>',
];

/** Biểu tượng của một bước triển khai, dùng chung bản web (TienTrinhBuoc) và mobile (CacBuocGhim). */
export function NetBuoc({ thuTu, className }: { thuTu: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]", className)}
      dangerouslySetInnerHTML={{ __html: NET_BUOC[thuTu % NET_BUOC.length] ?? "" }}
    />
  );
}
