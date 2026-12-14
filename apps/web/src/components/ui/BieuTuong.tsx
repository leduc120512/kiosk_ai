import type { KhoaBieuTuong } from "@kiosk-web/shared/types";

/** Nét SVG của từng biểu tượng, lấy từ bản khung. */
const NET: Record<KhoaBieuTuong, string> = {
  benhvien: '<path d="M12 6v6M9 9h6"/><rect x="4" y="3" width="16" height="18" rx="2"/>',
  nganhang: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  hanhchinh: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  banle: '<path d="M4 7h16l-1.5 12h-13z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  giaoduc: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  sanxuat: '<path d="M3 20V9l6 4V9l6 4V5h6v15z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
  kenh: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.6 10.6l6.8-3.2M8.6 13.4l6.8 3.2"/>',
  kiosk: '<rect x="6" y="2" width="12" height="15" rx="2"/><path d="M9 21h6M12 17v4"/>',
  chungtu: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h5"/>',
  agent: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
  dulieu:
    '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
};

interface BieuTuongProps {
  khoa: KhoaBieuTuong;
  /** "nho": tròn trắng, dùng trong nhãn thẻ. */
  co?: "thuong" | "nho";
}

export function BieuTuong({ khoa, co = "thuong" }: BieuTuongProps) {
  const nho = co === "nho";
  return (
    <i
      className={
        nho
          ? "grid size-6.5 place-items-center rounded-full bg-white not-italic shadow-xs"
          : "grid size-12 place-items-center rounded-2xl bg-brand-nhat not-italic"
      }
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`${nho ? "size-3.75 stroke-[1.9]" : "size-5 stroke-[1.8]"} fill-none stroke-brand [stroke-linecap:round] [stroke-linejoin:round]`}
        dangerouslySetInnerHTML={{ __html: NET[khoa] }}
      />
    </i>
  );
}
