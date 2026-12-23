"use client";

import { useEffect, useState } from "react";
import { goiAnToan } from "@/lib/goi-an-toan";
import type { ChoSua } from "@/lib/kieu";
import type { Loi } from "@/lib/api";

/** Danh sách những chỗ sẽ mất trong hộp "Bỏ thay đổi": truyền sẵn (`ds`), hoặc hỏi máy chủ lúc mở hộp (`tai`). */
export function DsSeBo(p: { ds: string[] } | { tai: () => Promise<{ ok: true; ds: ChoSua[] } | Loi> }) {
  const tai = "tai" in p ? p.tai : undefined;
  const [lay, datLay] = useState<string[] | null>(null);
  const [loi, datLoi] = useState("");
  useEffect(() => {
    if (!tai) return;
    let con = true;
    void goiAnToan(tai).then((kq) => {
      if (!con) return;
      if (kq.ok) datLay(kq.ds.map((c) => c.noi));
      else datLoi(kq.loi);
    });
    return () => {
      con = false;
    };
  }, [tai]);
  const ds = "ds" in p ? p.ds : lay;
  if (loi) return <p className="text-loi">Chưa lấy được danh sách chỗ sẽ bỏ: {loi}</p>;
  if (!ds) return <p role="status" className="animate-pulse text-ink-3">Đang lấy danh sách chỗ sẽ bỏ...</p>;
  if (!ds.length) return null;
  return (
    <div>
      <p className="font-medium text-ink">Sẽ bỏ {ds.length} chỗ:</p>
      <ul className="cuon-manh mt-1 max-h-48 list-disc space-y-0.5 overflow-y-auto rounded-lg border border-line py-2 pr-3 pl-7">
        {ds.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </div>
  );
}
