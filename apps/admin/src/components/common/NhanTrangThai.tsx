import type { NhanTrangThai as Nhan } from "@/lib/trang-thai";

/** Nhãn trạng thái tròn, màu theo bảng trạng thái. */
export function NhanTrangThai({ nhan }: { nhan: Nhan | undefined }) {
  if (!nhan) return null;
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${nhan.cls}`}>{nhan.ten}</span>;
}
