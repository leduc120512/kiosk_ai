/** Kết quả tìm trên Google trông ra sao: địa chỉ, tiêu đề, mô tả. */
export function XemGoogle({ diaChi, tieuDe, moTa }: { diaChi: string; tieuDe: string; moTa: string }) {
  return (
    <div className="rounded-lg border border-line-nhat bg-soft/60 px-4 py-3">
      <p className="truncate text-xs text-ink-2">{diaChi}</p>
      <p className="truncate text-[0.9375rem] text-brand-chu">{tieuDe}</p>
      <p className="line-clamp-2 text-xs text-ink-2">{moTa || "Mô tả sẽ hiện ở đây..."}</p>
    </div>
  );
}
