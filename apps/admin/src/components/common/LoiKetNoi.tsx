import { unstable_rethrow } from "next/navigation";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { NutThuLai } from "./NutThuLai";
import { THE } from "./ui";

/** Báo không lấy được dữ liệu từ backend: câu dễ hiểu, nút thử lại; phần cho người kỹ thuật gập lại. */
export function LoiKetNoi({ muc, chiTiet }: { muc: string; chiTiet: string }) {
  return (
    <>
      <DauTrang muc={muc} tieuDe={muc} />
      <ThanTrang rong="max-w-2xl">
        <div className={`${THE} space-y-4 p-6`}>
          <div>
            <h2 className="text-lg font-semibold text-ink">Chưa lấy được dữ liệu</h2>
            <p className="mt-1 text-sm text-ink-2">Máy chủ đang bận hoặc mất kết nối. Thử lại sau ít phút, vẫn lỗi thì báo người phụ trách kỹ thuật.</p>
          </div>
          <NutThuLai />
          <details className="text-xs text-ink-3">
            <summary className="cursor-pointer hover:text-ink">Chi tiết cho người kỹ thuật</summary>
            <p className="mt-2 font-mono break-words">{chiTiet}</p>
            <p className="mt-1">Kiểm backend (BACKEND_URL) và MongoDB có đang chạy không.</p>
          </details>
        </div>
      </ThanTrang>
    </>
  );
}

/** Câu lỗi để hiện. Gọi trong catch của trang: chuyển trang (hết phiên, về đăng nhập) thì cho đi tiếp, không nuốt. */
export const loiCua = (e: unknown) => {
  unstable_rethrow(e);
  return e instanceof Error ? e.message : String(e);
};
