"use client";

import { useState } from "react";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { baoNoi } from "./BaoNoi";

/** Nút sao chép: chép xong hiện dấu tích vài giây rồi trở lại như cũ. Không có `ten` thì chỉ hiện biểu tượng. */
export function NutChep({ chu, ten, nhan, className }: { chu: string; ten?: string; nhan: string; className: string }) {
  const [xong, datXong] = useState(false);
  return (
    <button
      type="button"
      className={className}
      title={nhan}
      aria-label={ten ? undefined : nhan}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(chu);
          datXong(true);
          window.setTimeout(() => datXong(false), 2000);
        } catch {
          baoNoi("Trình duyệt không cho chép. Bôi đen rồi bấm Ctrl+C.", true);
        }
      }}
    >
      <BieuTuong ten={xong ? "tich" : "copy"} />
      {ten ? (xong ? "Đã chép" : ten) : null}
    </button>
  );
}
