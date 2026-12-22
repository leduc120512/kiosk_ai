/** Khối xám nhấp nháy thay cho nội dung đang tải. */
function Khoi({ lop }: { lop: string }) {
  return <div className={`animate-pulse rounded-lg bg-line motion-reduce:animate-none ${lop}`} />;
}

/** Phần thân đang tải (dùng riêng khi đầu trang đã có sẵn, như khung Trang web). */
export function ThanCho() {
  return (
    <div role="status" className="space-y-3 rounded-xl bg-the p-4 shadow-the sm:p-6">
      <span className="sr-only">Đang tải</span>
      <Khoi lop="h-9 w-full sm:w-72" />
      {Array.from({ length: 8 }, (_, i) => (
        <Khoi key={i} lop="h-11 w-full" />
      ))}
    </div>
  );
}

/** Màn chờ cả trang: hiện ngay khi bấm menu, trong lúc máy chủ lấy dữ liệu. Cùng khung với DauTrang, ThanTrang để không giật. */
export function TrangCho() {
  return (
    <>
      <div className="flex min-h-16 items-center border-b border-line bg-the px-4 py-2 sm:px-6">
        <Khoi lop="h-7 w-48" />
      </div>
      <div className="p-4 sm:p-6">
        <ThanCho />
      </div>
    </>
  );
}
