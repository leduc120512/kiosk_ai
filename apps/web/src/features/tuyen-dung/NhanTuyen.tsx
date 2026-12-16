import { cn } from "@/lib/cn";

/** Chữ nhãn, gom một chỗ để sau chuyển sang i18n. */
const CHU = { gap: "Tuyển gấp", thuong: "Đang tuyển" } as const;

/**
 * Nhãn trạng thái ở thẻ vị trí và trang chi tiết. `gap` (vị trí `tuyenGap`): nền đỏ nhạt, chấm đỏ nhấp nháy, chữ "Tuyển gấp".
 * Không gấp: "Đang tuyển" màu xanh lá. Vị trí quá hạn đã bị lọc ở nguồn dữ liệu nên không cần trạng thái khác.
 * `nenToi`: đặt trên banner ảnh tối, nhãn gấp đổi sang nền đỏ đặc chữ trắng cho đủ tương phản.
 */
export function NhanTuyen({ gap, nenToi }: { gap?: boolean; nenToi?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-3 py-1.25 text-sm",
        gap ? (nenToi ? "bg-loi font-semibold text-white" : "bg-loi/8 font-semibold text-loi") : "bg-thanh-cong-nhat text-thanh-cong-dam",
      )}
    >
      {gap ? (
        <span aria-hidden="true" className="relative flex size-2">
          <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:animate-none", nenToi ? "bg-white" : "bg-loi")} />
          <span className={cn("relative size-2 rounded-full", nenToi ? "bg-white" : "bg-loi")} />
        </span>
      ) : null}
      {gap ? CHU.gap : CHU.thuong}
    </span>
  );
}
