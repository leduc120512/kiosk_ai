"use client";

import { useEffect } from "react";
import { baoNoi } from "@/components/common/BaoNoi";

/**
 * Màn sửa mở từ "Thêm vào..." của Thư viện ảnh (?anh=...): báo ảnh đã đặt sẵn và bỏ tham số khỏi địa chỉ,
 * để lưu xong hay tải lại trang không đặt ảnh thêm lần nữa.
 */
export function useAnhDatSan(co: boolean) {
  useEffect(() => {
    if (!co) return;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
    baoNoi("Đã đặt sẵn ảnh. Xem lại rồi bấm lưu để giữ.");
  }, [co]);
}
