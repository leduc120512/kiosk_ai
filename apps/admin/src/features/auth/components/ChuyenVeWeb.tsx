"use client";

import { useEffect } from "react";
import { THE } from "@/components/common/ui";

/**
 * Chuyển sang trang của web khách (ngoài /quan-tri). Làm ở trình duyệt vì redirect() của Next luôn ghép basePath /quan-tri,
 * còn trình duyệt biết đúng host web đang mở (máy dev, Vercel, tên miền thật đều đúng). Chạy cả khi tới đây bằng chuyển trang
 * trong quản trị (hết phiên giữa chừng, đăng xuất). Thẻ <a> thô để phòng trình duyệt tắt JavaScript.
 */
export function ChuyenVeWeb({ den }: { den: string }) {
  useEffect(() => {
    window.location.replace(den);
  }, [den]);
  return (
    <main className="grid min-h-dvh place-items-center bg-nen p-4">
      <p className={`${THE} p-6 text-sm text-ink-3`}>
        Đang chuyển về trang web...{" "}
        <a href={den} className="text-ink underline">
          Mở ngay
        </a>
      </p>
    </main>
  );
}
