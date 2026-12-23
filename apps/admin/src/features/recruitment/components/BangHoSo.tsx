import Link from "@/components/common/Link";
import { ngayGio } from "@/lib/dinh-dang";
import type { DongHoSo } from "@/features/recruitment/queries";
import { ngayPhongVan, TT_HO_SO } from "@/lib/trang-thai";
import { NhanTrangThai } from "@/components/common/NhanTrangThai";
import { VienCham } from "./ChiTiet";
import { Bang, COT_PHU, DONG, TD } from "@/components/layout/Bang";

/**
 * Bảng hồ sơ ứng tuyển (tab Hồ sơ và trang một vị trí), đặt trong `TheBang` của trang gọi.
 * `tenViTri` có thì thêm cột Vị trí.
 */
export function BangHoSo({ ds, tenViTri, trong }: { ds: DongHoSo[]; tenViTri?: Map<string, string>; trong: string }) {
  const cot = ["Ứng viên", ...(tenViTri ? ["Vị trí"] : []), "Nộp lúc", "Phỏng vấn", "CV", "Trạng thái"];
  return (
    <Bang cot={cot} anMobile={cot.slice(1, -1).map((_, i) => i + 1)} trong={ds.length ? undefined : trong}>
      {ds.map((h) => {
        const viTri = tenViTri ? (tenViTri.get(h.viTri) ?? (h.viTri || "Hồ sơ chung")) : "";
        return (
          <tr key={h._id} className={`relative ${DONG}`}>
            <td className={TD}>
              <Link href={`/tuyen-dung/ho-so/${h._id}`} className={`text-ink after:absolute after:inset-0 hover:text-brand-chu ${h.trangThai === "moi" ? "font-semibold" : "font-medium"}`}>
                {h.hoTen}
              </Link>
              <p className="text-xs text-ink-3">
                <span className="tabular-nums">{h._id}</span>
                <span className="hidden sm:inline"> · {h.email}</span>
              </p>
              {h.soTrung ? (
                <p className="mt-1" title="Cùng số điện thoại hoặc email, cùng vị trí">
                  <VienCham chu={`Nộp ${h.soTrung + 1} lần`} mau="warn" />
                </p>
              ) : null}
              <p className="mt-1 text-xs text-ink-2 sm:hidden">
                {viTri ? `${viTri} · ` : ""}
                <span className="tabular-nums">{ngayGio(h.luc)}</span>
              </p>
            </td>
            {tenViTri ? <td className={`${TD} ${COT_PHU} text-ink-2`}>{viTri}</td> : null}
            <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2 tabular-nums`}>{ngayGio(h.luc)}</td>
            <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2 tabular-nums`}>
              {h.phongVan ? `${ngayPhongVan(h.phongVan.ngay)} ${h.phongVan.gio}` : <span className="text-ink-3">Chưa hẹn</span>}
            </td>
            <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2`}>{h.cv ? <span title={h.cv.ten}>Có tệp</span> : <span className="text-ink-3">Không gửi</span>}</td>
            <td className={`${TD} whitespace-nowrap`}>
              <NhanTrangThai nhan={TT_HO_SO[h.trangThai]} />
            </td>
          </tr>
        );
      })}
    </Bang>
  );
}
