"use client";

import { useSearchParams } from "next/navigation";
import { OTimCongCu } from "@/components/layout/Bang";

/** Ô tìm chữ trên toàn web: tìm xong vẫn giữ từ khoá để sửa tiếp (khung mục Trang không đọc được tham số trên địa chỉ nên đọc ở đây). */
export function TimTrenWeb() {
  const q = useSearchParams().get("q") ?? "";
  return <OTimCongCu key={q} action="/noi-dung" giaTri={q} goiY="Tìm chữ trên toàn web" rong="" />;
}
