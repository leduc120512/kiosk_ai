import { timChuNhap } from "@kiosk-ai/shared/utils";
import { BieuTuong } from "@/components/layout/bieu-tuong";

/** Cảnh báo trước khi lên web: nội dung còn chữ nháp ("(thật)", "Điền sau", "TODO", "[["). Chỉ nhắc, không chặn. */
export function CanhBaoChuNhap({ giaTri }: { giaTri: unknown }) {
  const ds = timChuNhap(giaTri);
  if (!ds.length) return null;
  return (
    <p role="alert" className="my-3 flex gap-2 rounded-lg border border-warn-vien bg-warn-nhat px-3.5 py-2.5 text-sm text-warn">
      <BieuTuong ten="warn" className="mt-0.5 h-4 w-4 shrink-0" />
      <span>Nội dung còn chữ nháp: {ds.map((x) => `“${x}”`).join(", ")}. Khách sẽ thấy đúng như vậy, nên sửa trước khi xuất bản.</span>
    </p>
  );
}
