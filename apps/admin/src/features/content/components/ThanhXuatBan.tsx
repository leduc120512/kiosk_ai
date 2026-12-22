"use client";

import { useState } from "react";
import { boNhapNoiDung, xuatBanNoiDung } from "@/features/content/actions";
import { luuHetChuaLuu, useSoChuaLuu } from "@/components/common/chua-luu";
import { HopXacNhan } from "@/components/common/HopThoai";
import { CacNutLuu } from "@/components/common/ThanhLuu";
import { useHanhDong } from "@/components/common/ThongBao";

/** Thanh lưu của mục Trang. `soSua`: số chỗ ở bản nháp, tính trên mọi trang (xuất bản, bỏ là làm cho tất cả). */
export function ThanhXuatBan({ soSua }: { soSua: number }) {
  const [hoi, datHoi] = useState(false);
  const chuaLuu = useSoChuaLuu();
  const { dang, chay } = useHanhDong({ loiNoi: true });
  const luuRoiXuatBan = async () => {
    if (chuaLuu) {
      const kq = await luuHetChuaLuu("");
      if (!kq.ok) return kq;
    }
    return xuatBanNoiDung();
  };
  return (
    <>
      <CacNutLuu
        tt={chuaLuu ? "chua-luu" : soSua ? "nhap" : "da-xuat-ban"}
        dem={!chuaLuu && soSua ? `${soSua} chỗ sửa` : undefined}
        dang={dang}
        bo={soSua ? { lam: () => datHoi(true) } : undefined}
        luuNhap={{ lam: () => chay(() => luuHetChuaLuu("Đã lưu nháp.")), tat: !chuaLuu }}
        xuatBan={{ lam: () => chay(luuRoiXuatBan), tat: !soSua && !chuaLuu }}
      />
      {hoi ? (
        <HopXacNhan tieuDe="Bỏ thay đổi?" nut="Bỏ thay đổi" nguy lam={boNhapNoiDung} dong={() => datHoi(false)}>
          <p>{soSua} chỗ sửa ở tất cả các trang trở về như bản đang chạy trên web. Không lấy lại được.</p>
          <p>Chỉ muốn bỏ một ô thì bấm mũi tên hoàn tác ở ô đó.</p>
        </HopXacNhan>
      ) : null}
    </>
  );
}
