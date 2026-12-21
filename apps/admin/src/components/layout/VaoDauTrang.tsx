"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** Đưa nút thao tác của component trình duyệt lên đầu trang (ô #hanh-dong-trang), như bản xem trước. */
export function VaoDauTrang({ children }: { children: React.ReactNode }) {
  const [cho, datCho] = useState<HTMLElement | null>(null);
  useEffect(() => datCho(document.getElementById("hanh-dong-trang")), []);
  return cho ? createPortal(children, cho) : null;
}
