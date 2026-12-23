"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { BieuTuong } from "@/components/layout/bieu-tuong";

/** Ô tìm chữ trên toàn web: Enter là tìm, từ khoá vẫn nằm trong ô để sửa tiếp (chuyển trang tại chỗ, không tải lại cả trang). */
export function TimTrenWeb() {
  const r = useRouter();
  const q = useSearchParams().get("q") ?? "";
  const [chu, datChu] = useState(q);
  const [qTruoc, datQTruoc] = useState(q);
  const [dang, batDau] = useTransition();
  if (q !== qTruoc) {
    datQTruoc(q);
    // Sang trang khác (không còn ?q=) thì giữ chữ đang có; mở kết quả của từ khác thì theo từ đó.
    if (q) datChu(q);
  }
  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        const t = chu.trim();
        if (t) batDau(() => r.push(`/noi-dung?${new URLSearchParams({ q: t })}`));
      }}
    >
      <label className="sr-only" htmlFor="tim-web">
        Tìm chữ trên toàn web
      </label>
      <span className={`pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3 ${dang ? "animate-pulse" : ""}`}>
        <BieuTuong ten="tim" />
      </span>
      <input
        id="tim-web"
        name="q"
        type="search"
        value={chu}
        onChange={(e) => datChu(e.target.value)}
        placeholder="Tìm chữ trên toàn web"
        className="h-9 w-full rounded-lg border border-line bg-the pr-3 pl-9 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
      />
    </form>
  );
}
