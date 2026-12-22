"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DUONG_GOC } from "@/lib/duong-goc";
import { ChanHop, HopThoai } from "./HopThoai";
import { NUT_CHINH, NUT_PHU } from "./ui";

/**
 * Đặt trong form sửa: `khi` là còn thay đổi chưa lưu. Bấm link sang trang khác thì hỏi trước; đóng tab, tải lại thì trình duyệt hỏi.
 * Nút Lùi, Tới của trình duyệt chặn qua Navigation API; trình duyệt cũ không có thì không hỏi được.
 */
interface SuKienDiChuyen extends Event {
  navigationType: string;
  destination: { url: string; key: string };
}
interface DieuHuong extends EventTarget {
  traverseTo: (khoa: string) => { committed: Promise<unknown>; finished: Promise<unknown> };
}
const dieuHuong = () => (window as unknown as { navigation?: DieuHuong }).navigation;

/** Người dùng đã chọn rời đi: mọi CanhBaoRoi trong trang (mỗi ô chưa lưu có một cái) đều cho qua. */
let dangRoi = false;

/** Nơi định tới: link trong quản trị, hoặc bước lùi, tới của trình duyệt (khoá của Navigation API). */
type NoiToi = { link: string } | { khoa: string };

export function CanhBaoRoi({ khi }: { khi: boolean }) {
  const r = useRouter();
  const [toi, datToi] = useState<NoiToi | null>(null);
  const choQua = useRef(false);

  useEffect(() => {
    if (!khi) return;
    choQua.current = false;
    dangRoi = false;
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
      datToi({ link: `${u.pathname.slice(DUONG_GOC.length) || "/"}${u.search}${u.hash}` });
    };
    const luiToi = (e: Event) => {
      const d = e as SuKienDiChuyen;
      if (dangRoi || d.navigationType !== "traverse" || !d.cancelable || d.defaultPrevented) return;
      const u = new URL(d.destination.url);
      if (u.pathname === window.location.pathname && u.search === window.location.search) return;
      d.preventDefault();
      datToi({ khoa: d.destination.key });
    };
    const dh = dieuHuong();
    window.addEventListener("beforeunload", truocKhiDong);
    window.addEventListener("click", bamLink, true);
    dh?.addEventListener("navigate", luiToi);
    return () => {
      window.removeEventListener("beforeunload", truocKhiDong);
      window.removeEventListener("click", bamLink, true);
      dh?.removeEventListener("navigate", luiToi);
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
            if ("link" in toi) return r.push(toi.link);
            dangRoi = true;
            const di = dieuHuong()?.traverseTo(toi.khoa);
            di?.committed.catch(() => undefined);
            di?.finished.catch(() => undefined).finally(() => (dangRoi = false));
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
