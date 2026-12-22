"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { goiAnToan } from "@/lib/goi-an-toan";
import type { KetQua } from "@/lib/kieu";
import { ChanHop, HopThoai } from "./HopThoai";
import { DongThongBao, useHanhDong } from "./ThongBao";
import { NUT_CHINH, NUT_PHU } from "./ui";

type Luu = (luuDe: boolean) => Promise<KetQua>;

/**
 * Lưu mà không đè lên bản người khác (hay tab khác) vừa sửa: backend báo `trung` thì hỏi lấy bản mới hay lưu đè.
 * `luu(luuDe)`: luuDe là true thì không gửi mốc sửa. `layMoi`: mặc định tải lại dữ liệu, form dựng lại theo bản mới.
 */
export function useTranhDe({ layMoi, chuY }: { layMoi?: () => void; chuY?: string } = {}) {
  const r = useRouter();
  const [trung, datTrung] = useState<{ chu: string; luu: Luu } | null>(null);
  const { dang, tb, chay } = useHanhDong();
  const tranh = async (luu: Luu): Promise<KetQua> => {
    const kq = await goiAnToan(() => luu(false));
    if (!kq.ok && kq.trung) datTrung({ chu: kq.loi, luu });
    return kq;
  };
  const dong = () => datTrung(null);
  const hop = trung ? (
    <HopThoai tieuDe="Vừa có người sửa chỗ này" dong={dong} khoaDong={dang}>
      <div className="space-y-2 text-sm leading-relaxed text-ink-2">
        <p>{trung.chu}</p>
        <p>Lấy bản mới thì phần bạn vừa sửa sẽ mất. Lưu bản của tôi thì đè lên phần người kia vừa sửa.</p>
        {chuY ? <p className="text-warn">{chuY}</p> : null}
      </div>
      <DongThongBao tb={tb} className="mt-3" />
      <ChanHop>
        <button
          type="button"
          data-tieu-diem
          className={NUT_PHU}
          disabled={dang}
          onClick={() => {
            dong();
            if (layMoi) layMoi();
            else r.refresh();
          }}
        >
          Lấy bản mới
        </button>
        <button type="button" className={NUT_CHINH} disabled={dang} onClick={() => chay(() => trung.luu(true), dong)}>
          {dang ? "Đang lưu..." : "Lưu bản của tôi"}
        </button>
      </ChanHop>
    </HopThoai>
  ) : null;
  return { tranh, hop };
}
