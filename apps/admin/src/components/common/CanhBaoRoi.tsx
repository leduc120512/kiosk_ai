"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DUONG_GOC } from "@/lib/duong-goc";
import { ChanHop, HopThoai } from "./HopThoai";
import { NUT_CHINH, NUT_PHU } from "./ui";

/**
 * Đặt trong form sửa: `khi` là còn thay đổi chưa lưu. Bấm link sang trang khác thì hỏi trước; đóng tab, tải lại thì trình duyệt hỏi.
 * (Nút Lùi của trình duyệt Next không cho chặn, nên không hỏi được.)
 */
export function CanhBaoRoi({ khi }: { khi: boolean }) {
  const r = useRouter();
  const [toi, datToi] = useState<string | null>(null);
  const choQua = useRef(false);

  useEffect(() => {
    if (!khi) return;
    choQua.current = false;
    const truocKhiDong = (e: BeforeUnloadEvent) => {
      if (!choQua.current) e.preventDefault();
    };
    const bamLink = (e: MouseEvent) => {
      if (choQua.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (!a?.href || a.target === "_blank" || a.hasAttribute("download")) return;
      const u = new URL(a.href);
      // Link ra ngoài trang quản trị (mailto, web khách) đã có beforeunload; link neo trong trang thì không mất gì.
      if (u.origin !== window.location.origin || !u.pathname.startsWith(DUONG_GOC)) return;
      if (u.pathname === window.location.pathname && u.search === window.location.search) return;
      e.preventDefault();
      e.stopPropagation();
      datToi(`${u.pathname.slice(DUONG_GOC.length) || "/"}${u.search}${u.hash}`);
    };
    window.addEventListener("beforeunload", truocKhiDong);
    window.addEventListener("click", bamLink, true);
    return () => {
      window.removeEventListener("beforeunload", truocKhiDong);
      window.removeEventListener("click", bamLink, true);
    };
  }, [khi]);

  if (toi === null) return null;
  return (
    <HopThoai tieuDe="Rời trang mà chưa lưu?" dong={() => datToi(null)}>
      <p className="text-sm leading-relaxed text-ink-2">Những gì vừa sửa ở trang này chưa được lưu. Rời đi là mất phần đó.</p>
      <ChanHop>
        <button
          type="button"
          className={NUT_PHU}
          onClick={() => {
            choQua.current = true;
            datToi(null);
            r.push(toi);
          }}
        >
          Rời trang, bỏ sửa
        </button>
        <button type="button" data-tieu-diem className={NUT_CHINH} onClick={() => datToi(null)}>
          Ở lại
        </button>
      </ChanHop>
    </HopThoai>
  );
}
