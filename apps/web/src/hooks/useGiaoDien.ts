"use client";

import { useSyncExternalStore } from "react";
import { laGiaoDienWeb, ngheDoiGiaoDien } from "@/lib/man-hinh";

/**
 * "mobile" (dưới 640px), "web" (từ 640px), hoặc null khi chưa biết (render ở server, lúc hydrate).
 * Lúc null thì vẽ CẢ HAI bản và để CSS ẩn hiện, nên màn đầu không bị nháy; biết rồi mới gỡ bản thừa.
 * Thường không gọi thẳng, dùng ChiMobile, ChiWeb.
 */
export function useGiaoDien(): "mobile" | "web" | null {
  return useSyncExternalStore(
    ngheDoiGiaoDien,
    () => (laGiaoDienWeb() ? "web" : "mobile"),
    () => null,
  );
}
