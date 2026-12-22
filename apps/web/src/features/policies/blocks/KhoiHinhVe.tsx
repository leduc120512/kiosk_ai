import type { CSSProperties } from "react";
import type { MocThoiGian } from "@kiosk-ai/shared/types";
import { KhiHien } from "@/components/motion/KhiHien";
import { DaiVuot } from "@/components/slider/DaiVuot";
import { LOP_RAY } from "@/components/slider/lop-ray";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { boKyHieu, ChuChinhSach } from "../ChuChinhSach";
import { HinhHaiLop } from "../HinhHaiLop";
import { type KhoiKieu, LOP_MO_TA_THE } from "./kieu";

/** Thứ tự chạy của thanh màu (`lon-dan`), bong bóng chat (`hien-lan`) trong globals.css. */
const thuTu = (i: number) => ({ "--tt": i }) as CSSProperties;

const MAU_MOC: Record<MocThoiGian["mau"], string> = {
  vang: "bg-highlight",
  cam: "bg-highlight-dam",
  do: "bg-loi",
  den: "bg-ink",
  xanh: "bg-brand",
  xam: "bg-cham",
};

/** Mốc thời gian: thanh màu nối nhau ở trên, nội dung từng mốc ở dưới. */
export function KhoiMocThoiGian({ b }: { b: KhoiKieu<"moc-thoi-gian"> }) {
  return (
    <KhiHien tuongTac nhan={chu("Các mốc thời gian")}>
      <DaiVuot nhan={chu("Các mốc thời gian")} ten={b.ds.map((m) => `${boKyHieu(m.khi)}: ${m.tieuDe}`)}>
        <ol data-ray className={cn(LOP_RAY, "gap-1.5 sm:grid sm:auto-cols-fr sm:grid-flow-col")}>
          {b.ds.map((m, i) => (
            <li key={m.tieuDe} className="w-[68%] sm:w-auto">
              <span aria-hidden="true" style={thuTu(i)} className={cn("lon-dan block h-2.5 rounded-full", MAU_MOC[m.mau])} />
              <div className="pt-3.5 pr-5 sm:pt-4">
                <p className="text-sm text-mute">
                  <ChuChinhSach chu={m.khi} />
                </p>
                <h3 className="mt-0.5 text-lg leading-snug text-ink">{m.tieuDe}</h3>
                <p className={cn(LOP_MO_TA_THE, "sm:mt-1.5")}>
                  <ChuChinhSach chu={m.moTa} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </DaiVuot>
    </KhiHien>
  );
}

/** Phần gia hạn: kẻ sọc chéo. */
const LOP_SOC = "bg-[repeating-linear-gradient(135deg,var(--color-brand-vien)_0_0.25rem,var(--color-brand-nhat)_0.25rem_0.5rem)]";

/** Biểu đồ thời hạn: thanh đậm là số ngày thực hiện, phần sọc là số ngày gia hạn tối đa. Thanh dài nhất kín bề ngang. */
export function KhoiThoiHan({ b }: { b: KhoiKieu<"thoi-han"> }) {
  const daiNhat = Math.max(...b.ds.map((m) => m.ngay + m.giaHan));
  const rong = (ngay: number) => ({ width: `${(ngay / daiNhat) * 100}%` });
  return (
    <KhiHien tuongTac nhan={chu("Thời hạn theo từng yêu cầu")} className="rounded-2xl border border-line p-4.5 sm:p-6">
      <ul className="grid gap-5 sm:gap-3">
        {b.ds.map((m, i) => (
          <li key={m.viec} className="grid gap-2 sm:grid-cols-[18rem_minmax(0,1fr)] sm:items-center sm:gap-5">
            <span className="font-medium text-ink sm:text-base">{m.viec}</span>
            <span style={thuTu(i)} className="lon-dan flex h-10 gap-1">
              <span style={rong(m.ngay)} className="flex items-center rounded-xl bg-brand px-3 text-sm font-medium whitespace-nowrap text-white">
                {chu("{so} ngày", { so: m.ngay })}
              </span>
              <span style={rong(m.giaHan)} className={cn("flex items-center rounded-xl px-3 text-sm whitespace-nowrap text-brand-dam", LOP_SOC)}>
                {chu("thêm {so}", { so: m.giaHan })}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-line pt-4 text-sm text-mute">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-5 rounded-lg bg-brand" />
          {chu("Thời hạn thực hiện")}
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className={cn("h-3 w-5 rounded-lg", LOP_SOC)} />
          {chu("Số ngày gia hạn tối đa, chỉ một lần")}
        </span>
      </p>
    </KhiHien>
  );
}

const NEN_DOT = ["bg-brand-dam", "bg-[color-mix(in_srgb,var(--color-brand-dam),var(--color-brand))]", "bg-brand"];

/** Các đợt thanh toán: bề rộng mỗi thanh theo phần trăm của đợt (web), ô màu bên trái chữ (mobile). */
export function KhoiDotThanhToan({ b }: { b: KhoiKieu<"dot-thanh-toan"> }) {
  // Đợt nhỏ vẫn phải đủ rộng cho phần chữ bên dưới.
  const cot = b.ds.map((m) => `${Math.max(23, parseInt(boKyHieu(m.tyLe), 10) || 0)}fr`).join(" ");
  return (
    <KhiHien tuongTac nhan={chu("Các đợt thanh toán")}>
      <ol style={{ "--cot": cot } as CSSProperties} className="grid gap-3 sm:grid-cols-(--cot) sm:gap-1.5">
        {b.ds.map((m, i) => (
          <li key={m.tieuDe} className="group grid grid-cols-[5.75rem_minmax(0,1fr)] items-center gap-x-4 sm:block">
            <span
              style={thuTu(i)}
              className={cn(
                "lon-dan flex min-h-18 items-center justify-center rounded-2xl text-2xl font-semibold tracking-tight text-white sm:h-24 sm:justify-start sm:rounded-none sm:px-6 sm:text-4xl sm:group-first:rounded-l-2xl sm:group-last:rounded-r-2xl",
                NEN_DOT[i % NEN_DOT.length],
              )}
            >
              <ChuChinhSach chu={m.tyLe} toi />
            </span>
            <div className="sm:pt-4 sm:pr-4">
              <p className="text-sm text-mute">{chu("Đợt {so}", { so: i + 1 })}</p>
              <h3 className="text-[1.0625rem] leading-snug text-ink">{m.tieuDe}</h3>
              <p className="mt-0.5 leading-snug sm:mt-1.5 sm:text-base">{m.moTa}</p>
            </div>
          </li>
        ))}
      </ol>
    </KhiHien>
  );
}

/** Lời giải thích đi kèm một đoạn chat mẫu. */
export function KhoiHoiDap({ b }: { b: KhoiKieu<"hoi-dap"> }) {
  return (
    <div className={cn("grid items-start gap-5 sm:gap-10", b.doan.length > 0 && b.tin.length > 0 && "sm:grid-cols-2")}>
      {b.doan.length > 0 ? (
        <div className="grid gap-3 sm:gap-4">
          {b.doan.map((d) => (
            <p key={d} className="text-pretty">
              <ChuChinhSach chu={d} />
            </p>
          ))}
        </div>
      ) : null}
      {b.tin.length > 0 ? (
        <figure className="rounded-3xl bg-nen-demo p-4 sm:p-5">
          <KhiHien tuongTac nhan={chu("Đoạn chat mẫu")} className="grid gap-2.5 text-[0.9375rem] leading-normal">
            {b.tin.map((t, i) =>
              t.cua === "khach" ? (
                <p key={t.chu} style={thuTu(i)} className="hien-lan max-w-[85%] justify-self-end rounded-2xl bg-ink px-4 py-2.5 text-white">
                  {t.chu}
                </p>
              ) : (
                <div key={t.chu} style={thuTu(i)} className="hien-lan max-w-[92%] justify-self-start rounded-2xl bg-white px-4 py-3 text-ink shadow-sm">
                  <p>{t.chu}</p>
                  {t.ghiChu ? (
                    <p className="mt-2 flex items-center gap-1.5 text-[0.8125rem] font-medium text-brand">
                      <HinhHaiLop khoa={t.ghiChu.hinh} />
                      {t.ghiChu.chu}
                    </p>
                  ) : null}
                </div>
              ),
            )}
          </KhiHien>
          <figcaption className="mt-3.5 text-center text-[0.8125rem] text-mute">{chu("Ví dụ minh hoạ")}</figcaption>
        </figure>
      ) : null}
    </div>
  );
}
