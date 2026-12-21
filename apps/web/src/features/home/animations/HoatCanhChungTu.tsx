"use client";

import { useRef, useState, type ReactNode } from "react";
import { cho, useHoatCanhKhiHien } from "@/hooks/useHoatCanhKhiHien";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { rem } from "@/lib/don-vi";

/** Các bước bên cạnh hoạt cảnh. Gọi lúc dựng (chữ sửa được ở quản trị). */
const layCacBuoc = () => [chu("Nhận ảnh chụp hoá đơn"), chu("Căn thẳng, làm rõ ảnh"), chu("Đọc và điền từng trường"), chu("Người dùng duyệt, lưu vào ERP")];

/** Giá trị đọc được trên hoá đơn, theo thứ tự trường. */
const GIA_TRI = ["0001283", "12/12/2026", "0312 xxx xxx", "48.600.000"] as const;

/** Trường trên hoá đơn (nhãn bên trái) và ô tương ứng trong phiếu ERP. Gọi lúc dựng. */
const layTruong = () => [
  { nhanHoaDon: chu("Số"), nhanErp: chu("Số hoá đơn"), giaTri: GIA_TRI[0] },
  { nhanHoaDon: chu("Ngày"), nhanErp: chu("Ngày hoá đơn"), giaTri: GIA_TRI[1] },
  { nhanHoaDon: chu("MST bên bán"), nhanErp: chu("Mã số thuế"), giaTri: GIA_TRI[2] },
  { nhanHoaDon: chu("Tổng thanh toán"), nhanErp: chu("Tổng tiền"), giaTri: GIA_TRI[3] },
];

type TrangThaiO = { chu: string; kieu: "trong" | "go" | "xong" };
const O_TRONG: TrangThaiO[] = GIA_TRI.map(() => ({ chu: "", kieu: "trong" }));

const LOP_CHIP_BAY =
  "pointer-events-none absolute top-0 left-0 z-3 whitespace-nowrap rounded-md border-[0.09375rem] border-highlight-dam bg-highlight-nhat px-1.5 py-0.25 text-xs font-medium text-ink shadow-lg shadow-ink/30";

/**
 * Thẻ "AI đọc chứng từ": ảnh chụp hoá đơn được căn thẳng, quét, từng trường bay sang phiếu ERP rồi người dùng duyệt.
 * Nhận phần chữ của thẻ (render ở server) qua `phanChu`, vì danh sách bước nằm cạnh chữ nhưng chạy theo hoạt cảnh.
 */
export function HoatCanhChungTu({ phanChu, oPhat }: { phanChu: ReactNode; /** Chỗ phát video, phủ lên khung hoạt cảnh. */ oPhat: ReactNode }) {
  const khung = useRef<HTMLDivElement>(null);
  const dsSang = useRef<(HTMLElement | null)[]>([]);
  const dsO = useRef<(HTMLElement | null)[]>([]);

  const [buoc, setBuoc] = useState(0);
  const [thang, setThang] = useState(false);
  const [quet, setQuet] = useState<{ bat: boolean; y: number }>({ bat: false, y: 0 });
  const [chay, setChay] = useState(false);
  const [sang, setSang] = useState(-1);
  const [o, setO] = useState<TrangThaiO[]>(O_TRONG);
  const [sanSang, setSanSang] = useState(false);
  const [daDuyet, setDaDuyet] = useState(false);
  const [nhanNut, setNhanNut] = useState(false);

  const datO = (i: number, gt: TrangThaiO) => setO((ds) => ds.map((x, j) => (j === i ? gt : x)));

  /** Chip giá trị bay từ hoá đơn sang ô ERP (Web Animations API). */
  const bay = async (tu: HTMLElement, den: HTMLElement, giaTri: string) => {
    const goc = khung.current;
    if (!goc) return;
    const d = goc.getBoundingClientRect();
    const a = tu.getBoundingClientRect();
    const b = den.getBoundingClientRect();
    const chip = document.createElement("span");
    chip.className = LOP_CHIP_BAY;
    chip.textContent = giaTri;
    goc.appendChild(chip);
    const x0 = a.left - d.left;
    const y0 = a.top - d.top;
    const x1 = b.left - d.left + rem(0.375);
    const y1 = b.top - d.top + (b.height - a.height) / 2;
    try {
      await chip.animate(
        [
          { transform: `translate(${x0}px,${y0}px)` },
          { transform: `translate(${(x0 + x1) / 2}px,${(y0 + y1) / 2 - rem(1.75)}px) scale(1.1)`, offset: 0.5 },
          { transform: `translate(${x1}px,${y1}px) scale(.92)`, opacity: 0.15 },
        ],
        { duration: 750, easing: "cubic-bezier(.45,0,.25,1)" },
      ).finished;
    } catch {
      // Hoạt cảnh bị huỷ: bỏ qua.
    } finally {
      chip.remove();
    }
  };

  const datLai = () => {
    setBuoc(0);
    setThang(false);
    setQuet({ bat: false, y: 0 });
    setChay(false);
    setSang(-1);
    setO(O_TRONG);
    setSanSang(false);
    setDaDuyet(false);
  };

  useHoatCanhKhiHien(
    khung,
    async (ok) => {
      datLai();
      await cho(1000);
      if (!ok()) return;
      setBuoc(1);
      setThang(true);
      await cho(1100);
      if (!ok()) return;
      setBuoc(2);
      setQuet({ bat: true, y: 0 });
      for (let i = 0; i < GIA_TRI.length; i++) {
        const h = dsSang.current[i];
        const s = dsO.current[i];
        const gt: string = GIA_TRI[i] ?? "";
        if (!h || !s) continue;
        setQuet({ bat: true, y: h.offsetTop + h.offsetHeight / 2 });
        await cho(550);
        if (!ok()) return;
        setSang(i);
        setChay(true);
        await bay(h, s, gt);
        if (!ok()) return;
        for (let j = 1; j <= gt.length; j++) {
          datO(i, { chu: gt.slice(0, j), kieu: "go" });
          await cho(40);
          if (!ok()) return;
        }
        datO(i, { chu: gt, kieu: "xong" });
      }
      setQuet((q) => ({ ...q, bat: false }));
      setChay(false);
      setBuoc(3);
      setSanSang(true);
      await cho(1700);
      if (!ok()) return;
      setNhanNut(true);
      await cho(200);
      setNhanNut(false);
      setDaDuyet(true);
      setBuoc(4);
      await cho(3200);
    },
    () => {
      setThang(true);
      setSang(GIA_TRI.length);
      setO(GIA_TRI.map((gt) => ({ chu: gt, kieu: "xong" })));
      setSanSang(true);
      setDaDuyet(true);
      setBuoc(4);
    },
  );

  const cacBuoc = layCacBuoc();
  const truong = layTruong();

  return (
    <>
      <div className="grid content-start gap-3.5">
        {phanChu}
        {/* Danh sách bước và hoạt cảnh chỉ có ở web; mobile dùng HinhGon. */}
        <ol className="mt-1.5 hidden sm:grid">
          {cacBuoc.map((b, i) => (
            <li
              key={b}
              className={cn(
                "relative py-1.75 pl-7.5 text-[0.9375rem] transition-colors duration-300",
                i === buoc ? "font-medium text-ink" : i < buoc ? "text-txt" : "text-mute",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1/2 left-1 -mt-1.5 size-3 rounded-full border-2 transition",
                  i < buoc ? "border-thanh-cong bg-thanh-cong" : i === buoc ? "border-brand bg-white ring-[0.25rem] ring-brand/15" : "border-cham bg-white",
                )}
              />
              {i < cacBuoc.length - 1 ? (
                <span aria-hidden="true" className="absolute top-[calc(50%+0.4375rem)] left-2.25 h-[calc(100%-0.875rem)] w-0.5 bg-line" />
              ) : null}
              {b}
            </li>
          ))}
        </ol>
      </div>

      <div className="relative isolate hidden min-h-80 place-items-center overflow-hidden rounded-[0.39375rem] bg-soft p-6 has-data-dang-phat:z-2 sm:grid">
        <div
          ref={khung}
          role="img"
          aria-label={chu("Minh hoạ AI đọc hoá đơn rồi điền vào phiếu nhập kho trong ERP")}
          className="relative grid w-full max-w-150 items-center grid-cols-[minmax(0,1fr)_3.25rem_minmax(0,1.08fr)] gap-2"
        >
          {/* Ảnh chụp hoá đơn */}
          <div
            className={cn(
              "relative grid gap-1.75 overflow-hidden rounded-xl bg-white px-3.5 pt-3.5 pb-4 text-xs text-txt transition-[transform,filter,box-shadow] duration-800 ease-[cubic-bezier(.3,1.25,.5,1)]",
              thang ? "shadow-xl shadow-ink/15" : "translate-y-1.5 -rotate-5 grayscale-60 shadow-2xl shadow-ink/25",
            )}
          >
            <div className="mb-0.5 grid gap-0.25 border-b border-dashed border-line pb-2 text-center">
              <b className="text-[0.78rem] font-bold text-ink">{chu("Hoá đơn giá trị gia tăng")}</b>
              <small className="text-[0.66rem] text-mute">{chu("Ảnh chụp bằng điện thoại")}</small>
            </div>
            {truong.map((t, i) => {
              const dong = (
                <div key={t.giaTri} className={cn("flex items-center justify-between gap-2", i === 3 && "border-t border-line pt-1.75 font-semibold text-ink")}>
                  <span className={i === 3 ? "" : "text-mute"}>{t.nhanHoaDon}</span>
                  <em
                    ref={(el) => {
                      dsSang.current[i] = el;
                    }}
                    className={cn(
                      "-mr-1.5 rounded-[0.10938rem] px-1.5 py-0.25 whitespace-nowrap text-ink not-italic transition",
                      sang >= i && "bg-highlight-nhat ring-[0.09375rem] ring-highlight-dam",
                    )}
                  >
                    {t.giaTri}
                  </em>
                </div>
              );
              // Chèn mấy dòng mờ trước dòng tổng để giống hoá đơn thật.
              return i === 3 ? (
                <div key={t.giaTri} className="contents">
                  <i className="block h-1.5 rounded-sm bg-soft" />
                  <i className="block h-1.5 w-[78%] rounded-sm bg-soft" />
                  <i className="block h-1.5 w-[62%] rounded-sm bg-soft" />
                  {dong}
                </div>
              ) : (
                dong
              );
            })}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-0 -mt-3.5 h-7 bg-linear-to-b from-brand/0 via-brand/15 to-brand/0 transition-[top,opacity] duration-500 ease-[cubic-bezier(.5,0,.2,1)]",
                quet.bat ? "opacity-100" : "opacity-0",
              )}
              style={{ top: quet.y }}
            >
              <div className="absolute inset-x-1.5 top-3.25 h-0.5 rounded-sm bg-brand shadow-[0_0_0.75rem_0.125rem] shadow-brand/50" />
            </div>
          </div>

          {/* Mũi tên AI */}
          <div data-chay={chay} aria-hidden="true" className="mui-ten">
            <b
              className={cn(
                "absolute top-1/2 left-1/2 grid size-8 -translate-1/2 place-items-center rounded-full border border-line bg-white text-[0.7rem] font-bold text-brand shadow-md shadow-brand/30",
                chay && "animate-nhip",
              )}
            >
              AI
            </b>
          </div>

          {/* Phiếu nhập kho trong ERP */}
          <div className={cn("grid gap-2 overflow-hidden rounded-xl bg-white pb-3.5 text-xs shadow-xl shadow-ink/15 transition-shadow", daDuyet && "ring-[0.125rem] ring-thanh-cong-vien")}>
            <div className="flex items-center gap-1.25 border-b border-line bg-soft/60 px-3 py-2 text-[0.69rem] text-mute">
              <i className="size-1.75 flex-none rounded-full bg-line" />
              <i className="size-1.75 flex-none rounded-full bg-line" />
              <i className="size-1.75 flex-none rounded-full bg-line" />
              <span className="ml-1.5 truncate">{chu("ERP, phiếu nhập kho")}</span>
            </div>
            {truong.map((t, i) => {
              const tt = o[i] ?? { chu: "", kieu: "trong" };
              return (
                <div key={t.giaTri} className="grid gap-0.75 px-3 text-mute">
                  {t.nhanErp}
                  <span
                    ref={(el) => {
                      dsO.current[i] = el;
                    }}
                    className={cn(
                      "relative block min-h-7 truncate rounded-[0.15312rem] border py-1.25 pr-6.5 pl-2.25 text-ink transition",
                      tt.kieu === "go" && "dang-go border-brand bg-white ring-[0.1875rem] ring-brand/15",
                      tt.kieu === "xong" && "border-thanh-cong-vien bg-thanh-cong-nhat",
                      tt.kieu === "trong" && "border-line bg-soft/40",
                    )}
                  >
                    {tt.chu}
                    {tt.kieu === "xong" ? (
                      <i aria-hidden="true" className="absolute top-1/2 right-2.5 -mt-1 h-1.25 w-2.25 -rotate-45 border-b-2 border-l-2 border-thanh-cong" />
                    ) : null}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center justify-between gap-2 px-3 pt-0.5">
              <em className={cn("text-[0.72rem] font-medium text-thanh-cong-dam not-italic transition", sanSang ? "opacity-100" : "translate-y-1 opacity-0")}>
                {daDuyet ? chu("Đã lưu vào ERP") : chu("Chờ bạn duyệt")}
              </em>
              <span
                className={cn(
                  "rounded-[0.15312rem] px-3 py-1.25 font-medium text-white transition",
                  daDuyet ? "bg-thanh-cong" : "bg-ink",
                  sanSang ? "opacity-100" : "opacity-30",
                  nhanNut && "scale-90",
                )}
              >
                {daDuyet ? chu("Đã duyệt") : chu("Duyệt")}
              </span>
            </div>
          </div>
        </div>
        {oPhat}
      </div>
    </>
  );
}
