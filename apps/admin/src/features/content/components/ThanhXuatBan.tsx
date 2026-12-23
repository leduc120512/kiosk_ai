"use client";

import { useState } from "react";
import { DsSeBo } from "@/components/common/DsSeBo";
import { boNhapNoiDung, dsChoXuatBan } from "@/features/content/actions";
import { luuHetChuaLuu, useSoChuaLuu, useSoLoi } from "@/components/common/chua-luu";
import { HopXacNhan } from "@/components/common/HopThoai";
import { CacNutLuu } from "@/components/common/ThanhLuu";
import { useHanhDong } from "@/components/common/ThongBao";
import { HopXuatBan } from "./HopXuatBan";

/** Đưa người dùng tới ô lỗi đầu tiên: mở phần chứa nó (TheSection nghe đổi #sec-...) rồi đặt con trỏ vào. */
function toiOLoi() {
  const o = document.querySelector<HTMLElement>("#noi-dung-chinh [aria-invalid=true]") ?? document.querySelector<HTMLElement>("#noi-dung-chinh [role=alert]");
  const phan = o?.closest("section[id^=sec-]");
  if (phan && !o?.getClientRects().length) {
    window.location.hash = "";
    window.location.hash = phan.id;
  }
  window.setTimeout(() => {
    o?.scrollIntoView({ block: "center" });
    o?.focus({ preventScroll: true });
  }, 100);
}

/** Thanh lưu của mục Trang. `soSua`: số chỗ ở bản nháp, tính trên mọi trang (xuất bản, bỏ là làm cho tất cả). */
export function ThanhXuatBan({ soSua }: { soSua: number }) {
  const [hoi, datHoi] = useState(false);
  const [xem, datXem] = useState(false);
  const chuaLuu = useSoChuaLuu();
  const soLoi = useSoLoi();
  const { dang, chay } = useHanhDong({ loiNoi: true });
  return (
    <>
      {soLoi ? (
        <button type="button" onClick={toiOLoi} className="rounded-full bg-loi-nhat px-2.5 py-1 text-xs font-semibold text-loi hover:underline">
          {soLoi} chỗ còn lỗi, sửa xong mới xuất bản được
        </button>
      ) : null}
      <CacNutLuu
        tt={chuaLuu ? "chua-luu" : soSua ? "nhap" : "da-xuat-ban"}
        dem={!chuaLuu && soSua ? `${soSua} chỗ sửa` : undefined}
        dang={dang}
        bo={soSua ? { lam: () => datHoi(true) } : undefined}
        luuNhap={{ lam: () => chay(() => luuHetChuaLuu("Đã lưu nháp.")), tat: !chuaLuu }}
        xuatBan={{ lam: () => chay(() => luuHetChuaLuu(""), () => datXem(true)), tat: soLoi > 0 || (!soSua && !chuaLuu) }}
      />
      {xem ? <HopXuatBan dong={() => datXem(false)} /> : null}
      {hoi ? (
        <HopXacNhan tieuDe="Bỏ thay đổi?" nut="Bỏ thay đổi" nguy lam={boNhapNoiDung} dong={() => datHoi(false)}>
          <DsSeBo tai={dsChoXuatBan} />
          <p>{soSua} chỗ sửa ở tất cả các trang trở về như bản đang chạy trên web. Không lấy lại được.</p>
          <p>Chỉ muốn bỏ một ô thì bấm mũi tên hoàn tác ở ô đó.</p>
        </HopXacNhan>
      ) : null}
    </>
  );
}
