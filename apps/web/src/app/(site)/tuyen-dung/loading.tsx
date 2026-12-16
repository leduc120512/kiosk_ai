/** Khung chờ cho trang SSR (hiện ngay trong lúc server dựng trang): nền tối cao bằng banner. */
export default function DangTai() {
  return (
    <div className="flex min-h-[calc(100svh-var(--cao-header))] bg-ink" aria-busy="true" aria-label="Đang tải">
      <div className="khung my-auto grid gap-5">
        <div className="h-14 w-120 max-w-full animate-pulse rounded-xl bg-white/10" />
        <div className="h-16 w-160 max-w-full animate-pulse rounded-xl bg-white/10" />
      </div>
    </div>
  );
}
