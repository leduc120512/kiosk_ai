import Link from "@/components/common/Link";
import { DauTrang, ThanTrang } from "@/components/layout/DauTrang";
import { NUT_CHINH, THE } from "./ui";

/** Không có trang hoặc bản ghi này: vẫn trong khung quản trị, nói rõ mã nào, có nút về danh sách. `loai`: "yêu cầu", "bài viết"... */
export function KhongTimThay({ muc, loai, ma, ve, nutVe }: { muc: string; loai: string; ma?: string; ve: string; nutVe: string }) {
  let ten = ma ?? "";
  try {
    ten = decodeURIComponent(ten);
  } catch {
    // Mã gõ tay sai kiểu mã hoá: hiện nguyên như trên địa chỉ.
  }
  return (
    <>
      <DauTrang muc={muc} hrefMuc={ve} tieuDe="Không tìm thấy" veLai={ve} />
      <ThanTrang rong="max-w-2xl">
        <div className={`${THE} space-y-4 p-6`}>
          <div>
            <h2 className="text-lg font-semibold break-words text-ink">
              Không tìm thấy {loai}
              {ten ? ` ${ten.slice(0, 120)}` : ""}
            </h2>
            <p className="mt-1 text-sm text-ink-2">Có thể đường dẫn gõ sai, hoặc mục này đã bị xoá.</p>
          </div>
          <Link href={ve} className={NUT_CHINH}>
            {nutVe}
          </Link>
        </div>
      </ThanTrang>
    </>
  );
}
