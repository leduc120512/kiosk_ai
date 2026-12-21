"use client";

import { useEffect } from "react";
import { guiDuLieu } from "@/lib/gui-du-lieu";

/** Báo backend đã mở bài (cộng lượt xem; backend bỏ lượt xem lại cùng IP trong 6 giờ). Không vẽ gì, lỗi thì bỏ qua. */
export function DemLuotXem({ slug }: { slug: string }) {
  useEffect(() => {
    guiDuLieu.demLuotXem(slug).catch(() => undefined);
  }, [slug]);
  return null;
}
