"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { CO_CHUYEN_DONG } from "@/lib/chuyen-dong";
import { laGiaoDienWeb, ngheDoiGiaoDien } from "@/lib/man-hinh";

interface TuChuyenSlide {
  /** Dải cuộn ngang, mỗi phần tử con là một slide. */
  ray: RefObject<HTMLElement | null>;
  /** Slide mở sẵn. */
  batDau?: number;
  /** Mỗi slide đứng bao lâu (ms) rồi sang slide kế. 0: không tự chuyển. */
  khoang?: number;
  /**
   * Hàng chấm trang, mỗi con ứng một slide. Phần tử `[data-vach]` trong chấm đang xem chạy từ rỗng tới đầy đúng bằng `khoang`,
   * để người xem biết slide sắp tự chuyển. Dừng tự chuyển (đang chạm, ngoài màn...) thì vạch đầy sẵn.
   */
  hangCham?: RefObject<HTMLElement | null>;
}

/** Vị trí cuộn để slide thứ i nằm sát lề trái của dải. */
const viTri = (r: HTMLElement, i: number) => {
  const dau = r.children[0];
  const slide = r.children[i];
  if (!(dau instanceof HTMLElement) || !(slide instanceof HTMLElement)) return 0;
  return slide.offsetLeft - dau.offsetLeft;
};

/** Slide đang xem: slide có vị trí gần chỗ đang cuộn nhất. Cuộn hết dải thì là slide cuối. */
const slideDangXem = (r: HTMLElement) => {
  const cuoi = r.children.length - 1;
  if (r.scrollLeft >= r.scrollWidth - r.clientWidth - 2) return cuoi;
  let gan = 0;
  for (let i = 1; i <= cuoi; i++) if (Math.abs(viTri(r, i) - r.scrollLeft) < Math.abs(viTri(r, gan) - r.scrollLeft)) gan = i;
  return gan;
};

/**
 * Dải slide ở GIAO DIỆN MOBILE: biết đang xem slide nào, nhảy tới slide, và tự chuyển (docs/MOBILE-GIAO-DIEN-MOI.md).
 * - Đứng yên đủ `khoang` thì sang slide kế, hết thì về slide đầu. Mọi lần vuốt, chạm, bấm tab đều đếm lại từ đầu.
 * - Không chuyển khi: đang phát video trong dải (OPhat), tay còn đặt trên dải, dải ngoài màn, tab trình duyệt bị ẩn, đang dùng bàn phím trong dải,
 *   máy bật giảm chuyển động, hoặc đang ở giao diện web (dải thành lưới).
 * Vẫn là cuộn ngang gốc của trình duyệt, không chặn vuốt dọc, không tải Swiper.
 */
export function useTuChuyenSlide({ ray, batDau = 0, khoang = 5000, hangCham }: TuChuyenSlide) {
  const [dang, setDang] = useState(batDau);
  const hen = useRef<() => void>(() => {});

  const toi = useCallback(
    (i: number, muot = true) => {
      const r = ray.current;
      if (r) r.scrollTo({ left: viTri(r, i), behavior: muot ? "smooth" : "instant" });
    },
    [ray],
  );

  useEffect(() => {
    const r = ray.current;
    if (!r) return;
    // Theo công tắc chung (lib/chuyen-dong): không khớp CO_CHUYEN_DONG thì không tự chuyển.
    const coChuyenDong = window.matchMedia(CO_CHUYEN_DONG);
    let dongHo = 0;
    let khungHinh = 0;
    let nhinThay = false;
    let dangCham = false;
    /** Vạch tiến độ đang chạy trong chấm trang. Web Animations, không qua state: cuộn không vẽ lại component. */
    let vach: Animation | undefined;

    const chayVach = () => {
      vach?.cancel();
      const el = hangCham?.current?.children[slideDangXem(r)]?.querySelector("[data-vach]");
      vach = el?.animate([{ scale: "0 1" }, { scale: "1 1" }], { duration: khoang, easing: "linear" });
    };

    const dangPhat = () => {
      const o = useGiaoDienStore.getState().phatTai?.o;
      return o !== undefined && r.contains(document.getElementById(o));
    };

    const datHen = () => {
      clearTimeout(dongHo);
      if (!khoang || !nhinThay || dangCham || dangPhat() || document.hidden || laGiaoDienWeb() || !coChuyenDong.matches) {
        vach?.cancel();
        return;
      }
      chayVach();
      dongHo = window.setTimeout(() => {
        // Đang đi bằng bàn phím trong dải thì không giật nội dung khỏi tay người dùng.
        if (r.querySelector(":focus-visible")) return datHen();
        toi((slideDangXem(r) + 1) % r.children.length);
      }, khoang);
    };
    hen.current = datHen;

    const cuon = () => {
      datHen();
      if (khungHinh) return;
      khungHinh = requestAnimationFrame(() => {
        khungHinh = 0;
        setDang(slideDangXem(r));
      });
    };
    const cham = () => {
      dangCham = true;
      datHen();
    };
    const nha = () => {
      dangCham = false;
      datHen();
    };
    const doiMan = () => {
      if (!laGiaoDienWeb()) toi(batDau, false);
      datHen();
    };

    if (!laGiaoDienWeb() && batDau > 0) toi(batDau, false);
    const io = new IntersectionObserver(
      ([muc]) => {
        nhinThay = muc?.isIntersecting ?? false;
        datHen();
      },
      { threshold: 0.4 },
    );
    io.observe(r);
    r.addEventListener("scroll", cuon, { passive: true });
    r.addEventListener("touchstart", cham, { passive: true });
    r.addEventListener("touchend", nha, { passive: true });
    r.addEventListener("touchcancel", nha, { passive: true });
    document.addEventListener("visibilitychange", datHen);
    const huyNghe = ngheDoiGiaoDien(doiMan);
    const huyNgheVideo = useGiaoDienStore.subscribe((s, truoc) => {
      if (s.phatTai !== truoc.phatTai) datHen();
    });
    return () => {
      clearTimeout(dongHo);
      vach?.cancel();
      cancelAnimationFrame(khungHinh);
      io.disconnect();
      r.removeEventListener("scroll", cuon);
      r.removeEventListener("touchstart", cham);
      r.removeEventListener("touchend", nha);
      r.removeEventListener("touchcancel", nha);
      document.removeEventListener("visibilitychange", datHen);
      huyNghe();
      huyNgheVideo();
    };
  }, [ray, batDau, khoang, toi, hangCham]);

  /** Bấm tab, chấm trang: nhảy tới slide và đếm lại thời gian. */
  const chon = useCallback(
    (i: number) => {
      hen.current();
      toi(i);
    },
    [toi],
  );

  return { dang, chon };
}
