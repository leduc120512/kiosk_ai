import { unstable_rethrow } from "next/navigation";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { THE } from "./ui";

/** Báo không lấy được dữ liệu từ backend, kèm cách sửa. */
export function LoiKetNoi({ muc, chiTiet }: { muc: string; chiTiet: string }) {
  return (
    <>
      <DauTrang muc={muc} tieuDe={muc} />
      <ThanTrang rong="max-w-2xl">
        <div className={`${THE} space-y-2 p-6`}>
          <h2 className="text-lg font-bold">Chưa lấy được dữ liệu</h2>
          <p className="text-sm text-ink-2">Kiểm backend đang chạy (ở thư mục gốc repo: pnpm dev:api) và MongoDB đang chạy. Trang quản trị gọi backend ở BACKEND_URL (mặc định http://localhost:3070).</p>
          <p className="font-mono text-xs text-ink-3">{chiTiet}</p>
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
