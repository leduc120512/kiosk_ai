"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { cho } from "@/hooks/useHoatCanhKhiHien";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import type { Buoc, KhoaDich, KichBanDemo } from "./kich-ban-demo";
import { rem } from "@/lib/don-vi";

/*
 * Một phần mềm mẫu + khung chat: khách bấm câu gợi ý, AI trả lời từng bước và khoanh đúng nút.
 * Chỉ ở giao diện web, mobile dùng DemoTroLyGon. Kịch bản minh hoạ chạy ở trình duyệt, không gọi AI thật. Đổi ngành: thẻ cha đổi `key` để dựng lại từ đầu.
 */

type TinNhan =
  | { id: number; vai: "nguoi" | "ai"; loai: "chu"; noiDung: string; nguon?: string }
  | { id: number; vai: "ai"; loai: "dang-go" }
  | { id: number; vai: "ai"; loai: "buoc"; buoc: Buoc[]; nguon: string };

interface Vung {
  x: number;
  y: number;
  rong: number;
  cao: number;
  nhan: string;
  hien: boolean;
}

const lopTin = (vai: "nguoi" | "ai") =>
  cn(
    "max-w-[92%] rounded-2xl px-3 py-2 leading-relaxed",
    vai === "nguoi" ? "self-end rounded-br-sm bg-ink text-white" : "rounded-bl-sm border border-line bg-white",
  );

const lopO = "px-2.5 py-2";

interface DemoTroLyProps {
  kb: KichBanDemo;
  /** Chờ bao lâu (ms) rồi tự hỏi câu gợi ý đầu tiên. */
  treTuHoi?: number;
}

export function DemoTroLy({ kb, treTuHoi = 1200 }: DemoTroLyProps) {
  const [tin, setTin] = useState<TinNhan[]>([
    {
      id: 0,
      vai: "ai",
      loai: "chu",
      noiDung: chu("Chào bạn, mình hướng dẫn cách dùng phần mềm {ten}. Bạn cần làm gì?", { ten: kb.tenPhanMem.toLowerCase() }),
    },
  ]);
  const [hienGoiY, setHienGoiY] = useState(true);
  const [theMo, setTheMo] = useState<KhoaDich>("the-0");
  const [vung, setVung] = useState<Vung>({ x: 0, y: 0, rong: 0, cao: 0, nhan: "", hien: false });
  const [buocChi, setBuocChi] = useState<{ tinId: number; i: number } | null>(null);
  const [cauHoi, setCauHoi] = useState("");

  const khungApp = useRef<HTMLDivElement>(null);
  const khungLog = useRef<HTMLDivElement>(null);
  const dich = useRef<Partial<Record<KhoaDich, HTMLElement | null>>>({});
  const dangChi = useRef<{ khoa: KhoaDich; nhan: string } | null>(null);
  const luot = useRef(0);
  const demId = useRef(1);

  const gan = (khoa: KhoaDich) => (el: HTMLElement | null) => {
    dich.current[khoa] = el;
  };

  /** Đo vị trí nút trong phần mềm mẫu rồi đặt khung vàng lên đó. */
  const doVung = useCallback(() => {
    const muc = dangChi.current;
    const app = khungApp.current;
    const el = muc ? dich.current[muc.khoa] : null;
    if (!muc || !app || !el) return setVung((v) => ({ ...v, hien: false }));
    const a = app.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // Phần tử bị ẩn (vd menu trái ở mobile): không khoanh.
    if (r.width === 0) return setVung((v) => ({ ...v, hien: false }));
    const le = rem(0.3125);
    setVung({ x: r.left - a.left - le, y: r.top - a.top - le, rong: r.width + le * 2, cao: r.height + le * 2, nhan: muc.nhan, hien: true });
  }, []);

  const chiBuoc = useCallback((tinId: number, buoc: Buoc[], i: number) => {
    const b = buoc[i];
    if (!b) return;
    setBuocChi({ tinId, i });
    if (b[0].startsWith("the-")) setTheMo(b[0]);
    dangChi.current = { khoa: b[0], nhan: chu("Bước {so}", { so: i + 1 }) };
  }, []);

  // Đo sau khi DOM đã đổi thẻ, trước khi vẽ ra màn.
  useLayoutEffect(doVung, [buocChi, theMo, doVung]);

  const hoi = useCallback(
    async (q: string) => {
      const cuaToi = ++luot.current;
      setHienGoiY(false);
      dangChi.current = null;
      setVung((v) => ({ ...v, hien: false }));
      setBuocChi(null);
      const idNguoi = demId.current++;
      const idAi = demId.current++;
      setTin((ds) => [
        ...ds.filter((t) => t.loai !== "dang-go"),
        { id: idNguoi, vai: "nguoi", loai: "chu", noiDung: q },
        { id: idAi, vai: "ai", loai: "dang-go" },
      ]);
      await cho(900);
      if (cuaToi !== luot.current) return;

      const tl = kb.cauHoi.find((c) => c.hoi === q);
      if (!tl) {
        setTin((ds) =>
          ds.map((t) =>
            t.id === idAi
              ? {
                  id: idAi,
                  vai: "ai",
                  loai: "chu",
                  noiDung: chu("Bản chạy thử chỉ trả lời các câu gợi ý. Bản thật sẽ tra trong tài liệu phần mềm của bạn."),
                  nguon: chu("Chưa có nguồn phù hợp, có thể chuyển nhân viên hỗ trợ"),
                }
              : t,
          ),
        );
        setHienGoiY(true);
        return;
      }

      setTin((ds) => ds.map((t) => (t.id === idAi ? { id: idAi, vai: "ai", loai: "buoc", buoc: tl.buoc, nguon: tl.nguon } : t)));
      for (let i = 0; i < tl.buoc.length; i++) {
        if (cuaToi !== luot.current) return;
        chiBuoc(idAi, tl.buoc, i);
        await cho(1700);
      }
      if (cuaToi === luot.current) setHienGoiY(true);
    },
    [chiBuoc, kb],
  );

  // Tự hỏi câu đầu để khách thấy ngay trợ lý làm gì.
  useEffect(() => {
    const dau = kb.cauHoi[0];
    if (!dau) return;
    const hen = setTimeout(() => void hoi(dau.hoi), treTuHoi);
    return () => {
      clearTimeout(hen);
      luot.current++;
    };
  }, [hoi, kb, treTuHoi]);

  // Đổi cỡ khung thì khoanh lại cho đúng chỗ.
  useEffect(() => {
    const app = khungApp.current;
    if (!app) return;
    const ro = new ResizeObserver(doVung);
    ro.observe(app);
    return () => ro.disconnect();
  }, [doVung]);

  // Có tin mới thì cuộn khung chat (chỉ trong khung, không cuộn cả trang).
  useEffect(() => {
    const log = khungLog.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [tin]);

  function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = cauHoi.trim();
    if (!q) return;
    setCauHoi("");
    void hoi(q);
  }

  return (
    <div
      role="group"
      aria-label={chu("Bản chạy thử trợ lý AI trong phần mềm {ten}", { ten: kb.tenPhanMem.toLowerCase() })}
      className="flex flex-1 flex-col overflow-hidden rounded-[0.30625rem] border border-line bg-white text-left"
    >
      <div className="flex items-center gap-1.5 border-b border-line px-3.5 py-2.5" aria-hidden="true">
        <i className="size-2.5 rounded-full bg-line" />
        <i className="size-2.5 rounded-full bg-line" />
        <i className="size-2.5 rounded-full bg-line" />
        <span className="mx-auto truncate rounded-md bg-soft px-6 py-0.5 text-xs text-mute sm:px-10">{kb.url}</span>
      </div>

      <div className="grid min-h-0 flex-1 sm:grid-cols-[minmax(0,1fr)_minmax(18rem,22.5rem)]">
        {/* Phần mềm mẫu */}
        <div ref={khungApp} className="relative grid h-80 min-h-0 text-sm sm:h-auto sm:grid-cols-[10.5rem_minmax(0,1fr)]">
          <div className="hidden content-start gap-0.5 border-r border-line bg-soft/60 px-2.5 py-4 sm:grid">
            <div className="px-2.5 pb-3.5 font-semibold">{kb.tenPhanMem}</div>
            {kb.menu.map((m) => {
              const mo = m === kb.menuMo;
              return (
                <div
                  key={m}
                  ref={mo ? gan("menu") : undefined}
                  className={cn("rounded-lg px-2.5 py-2 text-txt", mo && "bg-white font-medium text-ink ring-1 ring-line")}
                >
                  {m}
                </div>
              );
            })}
          </div>

          <div className="flex min-h-0 flex-col gap-3.5 overflow-hidden p-5">
            <p className="text-lg font-semibold">{kb.menuMo}</p>
            <div className="flex gap-0.5 border-b border-line">
              {kb.the.map((t, i) => {
                const khoa = `the-${i}` as KhoaDich;
                return (
                  <div
                    key={t}
                    ref={gan(khoa)}
                    className={cn(
                      "-mb-0.25 border-b-[length:calc(2px/var(--phong,1))] px-3 py-2 whitespace-nowrap transition-colors duration-300",
                      theMo === khoa ? "border-ink font-medium text-ink" : "border-transparent text-mute",
                    )}
                  >
                    {t}
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="min-w-28 flex-1 truncate rounded-lg border border-line px-3 py-1.5 text-cham">{kb.oTim}</span>
              {kb.nut.map((n, i) => (
                <span
                  key={n}
                  ref={gan(`nut-${i}` as KhoaDich)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 font-medium whitespace-nowrap",
                    i === 2 ? "border-brand bg-brand text-white" : "border-line",
                  )}
                >
                  {n}
                </span>
              ))}
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-left text-xs text-mute">
                  {kb.cot.map((c, i) => (
                    <th
                      key={c}
                      className={cn(
                        "border-b border-line px-2.5 py-2 font-medium",
                        i === 2 && "text-right",
                        i === 3 && "hidden sm:table-cell",
                      )}
                    >
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {kb.dong.map((d) => (
                  <tr key={d.o[0]} className="border-b border-soft whitespace-nowrap text-txt">
                    <td className={cn(lopO, "text-mute")}>{d.o[0]}</td>
                    <td className={cn(lopO, "text-ink")}>{d.o[1]}</td>
                    <td className={cn(lopO, "text-right", d.canhBao && "font-medium text-loi")}>{d.o[2]}</td>
                    <td className={cn(lopO, "hidden sm:table-cell")}>{d.o[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            className="vung-chi"
            aria-hidden="true"
            style={{ left: vung.x, top: vung.y, width: vung.rong, height: vung.cao, opacity: vung.hien ? 1 : 0 }}
          >
            <em className="absolute top-[calc(100%+0.5rem)] -left-0.5 rounded-md bg-ink px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white not-italic">
              {vung.nhan}
            </em>
          </div>
        </div>

        {/* Khung chat */}
        <div className="flex h-[26.25rem] min-h-0 flex-col border-t border-line bg-linear-to-b from-soft/60 to-white sm:h-auto sm:border-t-0 sm:border-l">
          <div className="flex items-center gap-2.5 border-b border-line px-4 py-3.5 text-sm">
            <Image src="/images/logo-k.webp" alt="" width={30} height={29} className="size-7.5 flex-none object-contain" />
            <div>
              <strong className="font-semibold">{chu("Trợ lý hướng dẫn")}</strong>
              <small className="block text-xs text-mute">{chu("Trả lời theo tài liệu của phần mềm")}</small>
            </div>
          </div>

          <div ref={khungLog} aria-live="polite" className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-4 text-sm">
            {tin.map((t) => {
              if (t.loai === "dang-go") {
                return (
                  <div key={t.id} className={lopTin("ai")} aria-label={chu("Trợ lý đang trả lời")}>
                    {[0, 150, 300].map((tre) => (
                      <span
                        key={tre}
                        className="mr-1 inline-block size-1.5 animate-nhay rounded-full bg-mute"
                        style={{ animationDelay: `${tre}ms` }}
                      />
                    ))}
                  </div>
                );
              }
              if (t.loai === "buoc") {
                return (
                  <div key={t.id} className={lopTin("ai")}>
                    {chu("Bạn làm {so} bước:", { so: t.buoc.length })}
                    <ol className="mt-1.5 grid gap-0.5">
                      {t.buoc.map((b, i) => {
                        const dangChon = buocChi?.tinId === t.id && buocChi.i === i;
                        return (
                          <li key={b[0] + i}>
                            <button
                              type="button"
                              onClick={() => {
                                luot.current++;
                                chiBuoc(t.id, t.buoc, i);
                                setHienGoiY(true);
                              }}
                              className={cn(
                                "grid w-full grid-cols-[1.375rem_minmax(0,1fr)] gap-2 rounded-lg px-1.5 py-1 text-left transition-colors duration-300",
                                dangChon && "bg-highlight-nhat/60",
                              )}
                            >
                              <span
                                className={cn(
                                  "mt-0.25 grid size-5 place-items-center rounded-full text-[0.7rem] font-semibold",
                                  dangChon ? "bg-highlight" : "bg-soft",
                                )}
                              >
                                {i + 1}
                              </span>
                              {b[1]}
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                    <small className="mt-1.5 block text-xs text-mute">{chu("Nguồn: {nguon}", { nguon: t.nguon })}</small>
                  </div>
                );
              }
              return (
                <div key={t.id} className={lopTin(t.vai)}>
                  {t.noiDung}
                  {t.nguon ? <small className="mt-1.5 block text-xs text-mute">{t.nguon}</small> : null}
                </div>
              );
            })}
          </div>

          {hienGoiY ? (
            <div className="flex flex-wrap gap-1.5 px-4 pb-3">
              {kb.cauHoi.map((c) => (
                <button
                  key={c.hoi}
                  type="button"
                  onClick={() => void hoi(c.hoi)}
                  className="min-h-8.5 rounded-full border border-line bg-white px-3 text-[0.8125rem] text-txt hover:border-brand hover:text-brand"
                >
                  {c.hoi}
                </button>
              ))}
            </div>
          ) : null}

          <form onSubmit={gui} className="mx-3 mb-3 flex rounded-xl border border-line bg-white">
            <input
              value={cauHoi}
              onChange={(e) => setCauHoi(e.target.value)}
              placeholder={chu("Hỏi cách làm một việc...")}
              aria-label={chu("Câu hỏi")}
              className="min-w-0 flex-1 rounded-xl bg-transparent px-3.5 py-2.5 text-base focus:outline-none"
            />
            <button type="submit" className="m-1.5 rounded-lg bg-brand px-4 text-sm font-medium text-white">
              {chu("Gửi")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
