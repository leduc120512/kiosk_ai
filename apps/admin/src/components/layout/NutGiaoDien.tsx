"use client";

import { BieuTuong } from "./bieu-tuong";

/** Đổi sáng, tối. Dùng chung khoá "ldp-theme" với LONGDO để hai bên cùng một chế độ. */
export function NutGiaoDien() {
  const doi = () => {
    const html = document.documentElement;
    const toi = !html.classList.contains("dark");
    html.classList.toggle("dark", toi);
    try {
      localStorage.setItem("ldp-theme", toi ? "dark" : "light");
    } catch {
      // Không lưu được thì chỉ đổi lần này.
    }
  };
  return (
    <button type="button" onClick={doi} title="Đổi giao diện sáng/tối" aria-label="Đổi giao diện sáng/tối" className="grid h-9 w-9 place-items-center rounded-lg text-ink-3 transition hover:bg-soft hover:text-ink">
      <span className="dark:hidden">
        <BieuTuong ten="trang-toi" className="h-5 w-5" />
      </span>
      <span className="hidden dark:block">
        <BieuTuong ten="mat-troi" className="h-5 w-5" />
      </span>
    </button>
  );
}
