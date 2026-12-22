"use client";

import { NUT_CHINH, NUT_PHU, THE } from "@/components/common/ui";
import { qt } from "@/lib/duong-goc";

/** Màn nào hỏng thì chỉ màn đó báo lỗi, thanh bên vẫn còn để sang chỗ khác. */
export default function LoiMan({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="p-4 sm:p-6">
      <div role="alert" className={`${THE} max-w-2xl space-y-4 p-6`}>
        <div>
          <h1 className="text-lg font-semibold text-ink">Màn này đang gặp lỗi</h1>
          <p className="mt-1 text-sm text-ink-2">Máy chủ đang bận hoặc mất kết nối. Thử lại sau ít phút, vẫn lỗi thì báo người phụ trách kỹ thuật kèm mã bên dưới.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={NUT_CHINH} onClick={reset}>
            Thử lại
          </button>
          <a href={qt("/")} className={NUT_PHU}>
            Về Bảng tin
          </a>
        </div>
        {error.digest ? <p className="font-mono text-xs text-ink-3">Mã lỗi: {error.digest}</p> : null}
      </div>
    </div>
  );
}
