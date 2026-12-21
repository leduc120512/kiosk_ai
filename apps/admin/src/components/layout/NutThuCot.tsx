"use client";

/** Thu gọn, mở cột "Quản lý website" (như bản xem trước). Nhớ lựa chọn trong máy. */
export function NutThuCot() {
  const doi = () => {
    const html = document.documentElement;
    const an = !html.hasAttribute("data-an-cot");
    html.toggleAttribute("data-an-cot", an);
    try {
      localStorage.setItem("ldp-an-cot", an ? "1" : "0");
    } catch {
      // Trình duyệt chặn lưu thì thôi, chỉ đổi lần này.
    }
  };
  return (
    <button type="button" onClick={doi} title="Thu gọn / mở danh sách" aria-label="Thu gọn hoặc mở cột Quản lý website" className="-ml-1 hidden h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-3 transition hover:bg-soft hover:text-ink sm:grid">
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 4v16" />
      </svg>
    </button>
  );
}
