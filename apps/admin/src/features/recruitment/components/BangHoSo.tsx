import Link from "next/link";
import { ngayGio } from "@/lib/dinh-dang";
import type { DongHoSo } from "@/features/recruitment/queries";
import { ngayPhongVan, TT_HO_SO } from "@/lib/trang-thai";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { Bang, DONG, TD } from "@/components/layout/Bang";
import { IconTd } from "./ChiTiet";

/**
 * Bảng hồ sơ ứng tuyển (tab Hồ sơ và trang một vị trí), đặt trong `TheBang` của trang gọi.
 * `batDau`: số thứ tự của dòng đầu (theo trang đang xem). `tenViTri` có thì thêm cột Vị trí.
 */
export function BangHoSo({ ds, tenViTri, batDau = 1, trong }: { ds: DongHoSo[]; tenViTri?: Map<string, string>; batDau?: number; trong: string }) {
  const cot = ["STT", "Mã hồ sơ", "Ứng viên", ...(tenViTri ? ["Vị trí"] : []), "Kinh nghiệm", "Nộp lúc", "Phỏng vấn", "CV", "Trạng thái"];
  return (
    <Bang cot={cot} trong={ds.length ? undefined : trong}>
      {ds.map((h, i) => (
        <tr key={h._id} className={`relative ${DONG}`}>
          <td className={`${TD} w-12 text-ink-3 tabular-nums`}>{batDau + i}</td>
          <td className={`${TD} font-medium whitespace-nowrap text-brand-chu tabular-nums`}>{h._id}</td>
          <td className={TD}>
            <Link href={`/tuyen-dung/ho-so/${h._id}`} className={`text-ink after:absolute after:inset-0 hover:text-brand-chu ${h.trangThai === "moi" ? "font-semibold" : "font-medium"}`}>
              {h.hoTen}
            </Link>
            <p className="text-xs text-ink-3">{h.email}</p>
          </td>
          {tenViTri ? <td className={`${TD} text-ink-2`}>{tenViTri.get(h.viTri) ?? (h.viTri || "Hồ sơ chung")}</td> : null}
          <td className={`${TD} text-ink-2`}>{h.kinhNghiem}</td>
          <td className={`${TD} whitespace-nowrap text-ink-2 tabular-nums`}>{ngayGio(h.luc)}</td>
          <td className={`${TD} whitespace-nowrap text-ink-2 tabular-nums`}>{h.phongVan ? `${h.phongVan.gio} · ${ngayPhongVan(h.phongVan.ngay)}` : ""}</td>
          <td className={TD}>
            {h.cv ? (
              <span className="inline-flex items-center gap-1 text-xs text-ink-2" title={h.cv.ten}>
                <IconTd ten="ho-so" className="h-3.5 w-3.5 text-ink-3" />
                <span className="tabular-nums">{h.cv.kb} KB</span>
              </span>
            ) : null}
          </td>
          <td className={TD}>
            <NhanTrangThai nhan={TT_HO_SO[h.trangThai]} />
          </td>
        </tr>
      ))}
    </Bang>
  );
}
