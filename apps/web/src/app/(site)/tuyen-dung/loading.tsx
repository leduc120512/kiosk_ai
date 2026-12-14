/** Khung chờ cho trang SSR (hiện ngay trong lúc server dựng trang). */
export default function DangTai() {
  return (
    <div className="khung grid gap-4 py-16" aria-busy="true" aria-label="Đang tải">
      <div className="h-12 w-64 animate-pulse rounded-xl bg-soft" />
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl bg-soft" />
      ))}
    </div>
  );
}
