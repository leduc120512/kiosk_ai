"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { luuChu, luuDanhSach } from "@/features/content/actions";
import { docGoDo, xoaGoDo, type GoDo } from "@/features/content/go-do";
import { luuHetChuaLuu } from "@/components/common/chua-luu";
import { useHanhDong } from "@/components/common/ThongBao";
import { NUT_CONG_CU_NHO } from "@/components/common/ui";
import type { DongDanhSach, KetQua } from "@/lib/kieu";

const theoDoiMang = (f: () => void) => {
  window.addEventListener("online", f);
  window.addEventListener("offline", f);
  return () => {
    window.removeEventListener("online", f);
    window.removeEventListener("offline", f);
  };
};

const VACH = "flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-warn-nhat px-5 py-2.5 text-sm text-warn";

/**
 * Hai việc giữ chữ khỏi mất ở mục Trang: báo khi mất mạng rồi tự lưu nháp khi có mạng lại; mở trang mà còn chữ gõ dở lần trước
 * (đóng nhầm tab, hết phiên) thì mời lấy lại. `dangCo`: mã ô → chữ đang có; `danhSach`: mã của các danh sách lặp.
 */
export function NhacGoDo({ dangCo, danhSach }: { dangCo: Map<string, string>; danhSach: Set<string> }) {
  const coMang = useSyncExternalStore(theoDoiMang, () => navigator.onLine, () => true);
  const [ds, datDs] = useState<GoDo[]>([]);
  const { dang, chay } = useHanhDong({ loiNoi: true });

  useEffect(() => {
    // Chỉ đọc một lần lúc mở trang: chữ gõ sau đó đã nằm ngay trên màn hình.
    const con = docGoDo(dangCo);
    if (con.length) datDs(con);
  }, []);
  const luuLai = useRef(() => {});
  useEffect(() => {
    luuLai.current = () => chay(() => luuHetChuaLuu("Có mạng lại, đã lưu nháp."));
  });
  // Gắn đúng một lần: có mạng lại là component vẽ lại ngay, gắn lại mỗi lần vẽ thì bị gỡ trước khi kịp chạy.
  useEffect(() => {
    const f = () => luuLai.current();
    window.addEventListener("online", f);
    return () => window.removeEventListener("online", f);
  }, []);

  const layLai = async (): Promise<KetQua> => {
    for (const g of ds) {
      const kq = danhSach.has(g.id) ? await luuDanhSach(g.id, JSON.parse(g.chu) as DongDanhSach[], g.nen ? (JSON.parse(g.nen) as DongDanhSach[]) : undefined) : await luuChu(g.id, g.chu, g.nen);
      if (!kq.ok) return kq.trung ? { ok: false, loi: `${kq.loi} Chữ gõ dở: “${g.chu.slice(0, 200)}”.` } : kq;
      xoaGoDo(g.id);
    }
    return { ok: true, thongBao: `Đã lấy lại ${ds.length} chỗ, đang ở bản nháp.` };
  };

  return (
    <>
      {coMang ? null : (
        <p role="status" className={VACH}>
          Mất mạng. Cứ gõ tiếp: chữ được giữ trên máy này, có mạng lại là tự lưu nháp.
        </p>
      )}
      {ds.length ? (
        <div role="status" className={VACH}>
          <span className="min-w-0 flex-1">Lần trước còn {ds.length} chỗ gõ dở chưa kịp lưu ở trang này.</span>
          <button type="button" className={NUT_CONG_CU_NHO} disabled={dang} onClick={() => chay(layLai, () => datDs([]))}>
            Lấy lại
          </button>
          <button
            type="button"
            className={NUT_CONG_CU_NHO}
            disabled={dang}
            onClick={() => {
              ds.forEach((g) => xoaGoDo(g.id));
              datDs([]);
            }}
          >
            Bỏ
          </button>
        </div>
      ) : null}
    </>
  );
}
