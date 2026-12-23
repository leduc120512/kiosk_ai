"use client";

import { soSanhBanGhi } from "@kiosk-ai/shared/utils";
import { xuatBan } from "@/features/records/actions";
import { SoSanhSua } from "@/features/content/components/SoSanhSua";
import { CanhBaoChuNhap } from "@/components/common/CanhBaoChuNhap";
import { ChanHop, HopThoai } from "@/components/common/HopThoai";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { NUT_CHINH, NUT_PHU } from "@/components/common/ui";
import type { GiaTri } from "@/features/records/o-sua";

const LUU_Y: Record<string, string> = {
  "chinh-sach": "Mỗi lần xuất bản chính sách là một phiên bản mới, khách đồng ý sau đó theo bản này.",
  "cau-hinh": "Thông tin & SEO và Menu & Footer dùng chung một bản nháp, nên chỗ sửa ở cả hai trang đều lên web.",
};

/** Xem lại chỗ đã đổi của một giải pháp, chính sách, thông tin chung trước khi đưa lên web. `nen`: mốc của bản nháp đang xem. */
export function HopXuatBanBanGhi({ loai, slug, giaTri, banNhap, nen, dong, sau }: { loai: "giai-phap" | "chinh-sach" | "cau-hinh"; slug: string; giaTri: GiaTri; banNhap: GiaTri | null; nen: string; dong: () => void; sau: () => void }) {
  const { dang, tb, chay } = useHanhDong();
  const doi = banNhap ? soSanhBanGhi(giaTri, banNhap) : [];
  return (
    <HopThoai tieuDe="Xuất bản lên web?" mo="Khách thấy ngay sau khi xuất bản. Xem lại từng chỗ trước khi đưa lên." dong={dong} khoaDong={dang} rong="max-w-2xl">
      {doi.length ? (
        <div className="divide-y divide-line-nhat rounded-xl border border-line px-4">
          {doi.map((x, i) => (
            <SoSanhSua key={i} c={{ id: String(i), trang: slug, ...x }} />
          ))}
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-ink-3">Bản nháp giống bản đang chạy.</p>
      )}
      {loai === "chinh-sach" ? null : <CanhBaoChuNhap giaTri={banNhap} />}
      {LUU_Y[loai] ? <p className="mt-3 text-xs text-ink-3">{LUU_Y[loai]}</p> : null}
      <DongThongBao tb={tb} className="mt-3" />
      <div className="sticky -bottom-5 -mb-5 bg-the pb-5 *:mt-3 *:border-t *:border-line *:pt-3">
        <ChanHop>
          <button type="button" data-tieu-diem className={NUT_PHU} disabled={dang} onClick={dong}>
            Để sau
          </button>
          <button
            type="button"
            className={NUT_CHINH}
            disabled={dang || !banNhap}
            onClick={() =>
              chay(
                () => xuatBan(loai, slug, nen),
                () => {
                  dong();
                  sau();
                },
              )
            }
          >
            {dang ? "Đang xuất bản..." : `Xuất bản ${doi.length} chỗ sửa`}
          </button>
        </ChanHop>
      </div>
    </HopThoai>
  );
}
