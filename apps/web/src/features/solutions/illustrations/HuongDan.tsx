"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cho } from "@/hooks/useHoatCanhKhiHien";
import { nenGiamChuyenDong } from "@/lib/chuyen-dong";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

/** Một bước của hướng dẫn tự chạy. */
export interface BuocHuongDan {
  /** Chú thích một dòng, không ghi số (số thứ tự tự thêm), vd "Khách hỏi trên Zalo". */
  chu: string;
  /** Chỗ con trỏ chỉ tới: giá trị `data-hd` của phần tử trong hình (hoặc hàm trả giá trị đó). Bỏ trống: con trỏ đứng yên. */
  dich?: string | (() => string);
  /** false: chỉ trỏ vào, không "bấm" (không có vòng sóng). Mặc định bấm. */
  bam?: boolean;
  /** Việc làm lúc "bấm": đổi trạng thái của hình như khi khách bấm thật. */
  lam?: () => void;
  /** Dừng ở bước này bao lâu sau khi bấm (ms). */
  dung?: number;
}

interface HuongDanProps {
  buoc: BuocHuongDan[];
  children: ReactNode;
  /** Đầu mỗi vòng hướng dẫn: đưa hình về trạng thái ban đầu. */
  datLai?: () => void;
  className?: string;
}

/** Chữ cố định, gọi lúc dựng (chu() cần bảng chữ đã nạp). */
const layChu = () => ({
  tuThu: chu("Bạn đang tự bấm thử"),
  xemLai: chu("Xem hướng dẫn"),
  cacBuoc: chu("Các bước"),
});

/** Khách thôi chạm vào hình (chuột rời đi, không còn focus) bao lâu thì hướng dẫn chạy lại. Chỉ với chuột, không với cảm ứng. */
const CHO_CHAY_LAI = 8000;
const THOI_GIAN_DI = 700;

type CheDo = "huong-dan" | "khach";

/**
 * Hướng dẫn tự chạy cho hình minh hoạ: khi hình hiện trên màn và khách chưa đụng vào, một con trỏ ảo đi tới từng nút,
 * "bấm" (vòng sóng), hình phản hồi, dòng chú thích và chấm bước đổi theo. Lặp lại.
 * Khách rê chuột, chạm hay focus vào hình thì hướng dẫn dừng, khách tự bấm; rời chuột 8 giây thì chạy lại.
 * Ra khỏi màn hoặc tab ẩn thì tạm dừng. Máy cần giảm chuyển động (lib/chuyen-dong): không chạy, chỉ hiện danh sách bước.
 * Hàng chú thích luôn cao cố định nên đổi chế độ không làm khung nhảy.
 */
export function HuongDan({ buoc, children, datLai, className }: HuongDanProps) {
  const vo = useRef<HTMLDivElement>(null);
  const conTro = useRef<HTMLDivElement>(null);
  const song = useRef<HTMLSpanElement>(null);
  const [giam, setGiam] = useState(false);
  const [cheDo, setCheDo] = useState<CheDo>("huong-dan");
  const [dang, setDang] = useState(0);
  const [hienConTro, setHienConTro] = useState(false);

  // Bản mới nhất của props cho vòng lặp chạy nền (props đổi mỗi lần render vì hàm `lam` đóng trên state của hình).
  const buocMoi = useRef(buoc);
  const datLaiMoi = useRef(datLai);
  const cheDoMoi = useRef(cheDo);
  const capNhat = useRef<() => void>(() => {});
  useEffect(() => {
    buocMoi.current = buoc;
    datLaiMoi.current = datLai;
  });
  useEffect(() => {
    cheDoMoi.current = cheDo;
    capNhat.current();
  }, [cheDo]);

  useEffect(() => setGiam(nenGiamChuyenDong()), []);

  // Vòng hướng dẫn: chỉ chạy khi đang nhìn thấy, tab đang mở và khách chưa tự bấm.
  useEffect(() => {
    const el = vo.current;
    if (!el || giam) return;
    let nhinThay = false;
    let luot = 0;
    const duocChay = () => nhinThay && !document.hidden && cheDoMoi.current === "huong-dan";

    const diToi = (dich: string) => {
      const muc = el.querySelector<HTMLElement>(`[data-hd="${dich}"]`);
      const ct = conTro.current;
      if (!muc || !ct) return null;
      const r = muc.getBoundingClientRect();
      if (!r.width) return null; // Phần tử đang ẩn (khung hẹp): bỏ qua bước di chuột.
      const g = el.getBoundingClientRect();
      const x = r.left - g.left + r.width / 2;
      const y = r.top - g.top + r.height / 2;
      ct.style.transform = `translate(${x}px, ${y}px)`;
      return { x, y };
    };

    const goSong = (x: number, y: number) => {
      const s = song.current;
      if (!s) return;
      s.style.left = `${x}px`;
      s.style.top = `${y}px`;
      s.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.3)", opacity: 0.7 },
          { transform: "translate(-50%, -50%) scale(1.6)", opacity: 0 },
        ],
        { duration: 650, easing: "ease-out" },
      );
    };

    // Đặt con trỏ ở góc dưới bên phải, không có chuyển động, trước khi đi tới bước đầu.
    const veDiemDau = () => {
      const ct = conTro.current;
      if (!ct) return;
      const g = el.getBoundingClientRect();
      ct.style.transitionDuration = "0ms";
      ct.style.transform = `translate(${g.width * 0.82}px, ${g.height * 0.8}px)`;
      void ct.offsetWidth; // Ép trình duyệt nhận vị trí mới trước khi bật lại chuyển động.
      ct.style.transitionDuration = `${THOI_GIAN_DI}ms`;
    };

    const batDau = () => {
      const cuaToi = ++luot;
      const con = () => cuaToi === luot && duocChay();
      void (async () => {
        datLaiMoi.current?.();
        setDang(0);
        veDiemDau();
        await cho(400);
        while (con()) {
          const ds = buocMoi.current;
          for (let i = 0; i < ds.length && con(); i++) {
            const b = ds[i];
            if (!b) continue;
            setDang(i);
            const dich = typeof b.dich === "function" ? b.dich() : b.dich;
            const diem = dich ? diToi(dich) : null;
            if (diem) {
              setHienConTro(true);
              await cho(THOI_GIAN_DI + 150);
              if (!con()) return;
              if (b.bam !== false) goSong(diem.x, diem.y);
            }
            b.lam?.();
            await cho(b.dung ?? 1800);
          }
          if (!con()) return;
          await cho(900);
          if (!con()) return;
          datLaiMoi.current?.();
          setDang(0);
        }
      })();
    };

    const dungLai = () => {
      luot++;
      setHienConTro(false);
    };
    capNhat.current = () => (duocChay() ? batDau() : dungLai());

    const io = new IntersectionObserver(
      ([muc]) => {
        if (!muc || muc.isIntersecting === nhinThay) return;
        nhinThay = muc.isIntersecting;
        capNhat.current();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    const doiTab = () => capNhat.current();
    document.addEventListener("visibilitychange", doiTab);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", doiTab);
      capNhat.current = () => {};
      luot++;
    };
  }, [giam]);

  // Khách đụng vào hình: dừng hướng dẫn. Rời chuột (và không còn focus bên trong) 8 giây thì chạy lại.
  const henChayLai = useRef(0);
  const khachLam = () => {
    window.clearTimeout(henChayLai.current);
    if (cheDoMoi.current !== "khach") setCheDo("khach");
  };
  const khachRoi = (chuot: boolean) => {
    window.clearTimeout(henChayLai.current);
    if (!chuot) return;
    henChayLai.current = window.setTimeout(() => {
      if (!vo.current?.contains(document.activeElement)) setCheDo("huong-dan");
    }, CHO_CHAY_LAI);
  };
  useEffect(() => () => window.clearTimeout(henChayLai.current), []);

  const CHU = layChu();
  return (
    <div
      ref={vo}
      className={cn("relative grid w-full justify-items-center", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && khachLam()}
      onPointerDown={khachLam}
      onPointerLeave={(e) => khachRoi(e.pointerType === "mouse")}
      onFocus={khachLam}
    >
      {children}

      {giam ? (
        <ol aria-label={CHU.cacBuoc} className="mt-3 grid w-full gap-0.5 text-xs text-txt">
          {buoc.map((b, i) => (
            <li key={b.chu}>
              {i + 1}. {b.chu}
            </li>
          ))}
        </ol>
      ) : (
        <div className="mt-3 flex h-7 w-full items-center justify-between gap-3 text-xs">
          {cheDo === "huong-dan" ? (
            <>
              <p key={dang} className="min-w-0 animate-hien-vao truncate font-medium text-ink">
                {dang + 1}. {buoc[dang]?.chu}
              </p>
              <span aria-hidden="true" className="flex flex-none gap-1">
                {buoc.map((b, i) => (
                  <i key={b.chu} className={cn("h-1.5 rounded-full transition-all duration-300", i === dang ? "w-4 bg-brand" : "w-1.5 bg-cham")} />
                ))}
              </span>
            </>
          ) : (
            <>
              <p className="min-w-0 truncate text-mute">{CHU.tuThu}</p>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setCheDo("huong-dan");
                }}
                className="flex-none rounded-full border border-line bg-white px-2.5 py-1 font-medium text-ink hover:border-brand-vien focus-visible:outline-offset-1"
              >
                {CHU.xemLai}
              </button>
            </>
          )}
        </div>
      )}

      {/* Con trỏ ảo và vòng sóng: chỉ để trang trí, trình đọc màn hình bỏ qua, không chặn chuột. */}
      {giam ? null : (
        <>
          <span ref={song} aria-hidden="true" className="pointer-events-none absolute z-10 size-9 rounded-full bg-brand/35 opacity-0" />
          <div
            ref={conTro}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 left-0 z-10 transition-[transform,opacity] ease-in-out",
              hienConTro && cheDo === "huong-dan" ? "opacity-100" : "opacity-0",
            )}
            style={{ transitionDuration: `${THOI_GIAN_DI}ms` }}
          >
            <svg viewBox="0 0 24 24" className="-mt-0.5 -ml-1 size-6 drop-shadow-md">
              <path d="M5 2.5 19.5 11l-6.4 1.8-3.3 6.4Z" className="fill-white stroke-ink" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
