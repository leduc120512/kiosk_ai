"use client";

import { useState, type CSSProperties } from "react";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { HuongDan, type BuocHuongDan } from "./HuongDan";

// Ba dòng hàng cộng lại 11.440.000, thuế 10% là 1.144.000, tổng 12.584.000.
const layDongHang = () => [
  { ten: chu("Giấy A4 70gsm, 50 ram"), tien: "3.600.000" },
  { ten: chu("Mực in laser, 12 hộp"), tien: "6.540.000" },
  { ten: chu("Bìa hồ sơ, 200 cái"), tien: "1.300.000" },
  { ten: chu("Thuế GTGT 10%"), tien: "1.144.000" },
];

/** Chữ trong hình, gọi lúc dựng (chu() cần bảng chữ đã nạp). */
const layChu = () => ({
  hoaDon: chu("Hoá đơn GTGT"),
  kyHieu: chu("Ký hiệu 1C26TAA, số 0001248"),
  tongCong: chu("Tổng cộng"),
  tongTien: "12.584.000",
  phieuNhap: chu("Phiếu nhập trong ERP"),
  oCanKiem: chu("Tổng tiền, bấm để kiểm"),
  oDaKiem: chu("Tổng tiền, đã khớp hoá đơn"),
  giaTriTong: chu("12.584.000 đ"),
  choDuyet: chu("Đã điền sẵn, chờ duyệt"),
  nhacKiem: chu("Kiểm ô tô vàng trước khi duyệt"),
  daLuu: chu("Đã lưu phiếu nhập PN-0932"),
  duyet: chu("Duyệt"),
  lamLai: chu("Làm lại"),
  huongDan: [chu("AI đọc hoá đơn, điền sẵn phiếu nhập"), chu("Ô AI chưa chắc được tô vàng để kiểm"), chu("Bấm Duyệt, phiếu vào ERP")],
});

/** Các ô AI điền chắc chắn. Ô tổng tiền (AI chưa chắc) là nút riêng bên dưới. */
const layOPhieu = () => [
  { nhan: chu("Số hoá đơn"), giaTri: "0001248" },
  { nhan: chu("Ngày"), giaTri: "08/12/2026" },
  { nhan: chu("Nhà cung cấp"), giaTri: chu("NCC-0215, văn phòng phẩm") },
];

type TrangThai = "cho" | "nhac" | "luu";

/**
 * Hoá đơn văn phòng phẩm: tia quét chạy trên hoá đơn, các ô của phiếu nhập được điền lần lượt.
 * Khách bấm ô tổng tiền (tô vàng, AI chưa chắc) để đối chiếu với hoá đơn, rồi bấm "Duyệt" để lưu phiếu.
 * Bấm "Duyệt" khi chưa kiểm thì phiếu nhắc kiểm trước.
 */
export function HinhChungTu() {
  const CHU = layChu();
  const DONG_HANG = layDongHang();
  const O_PHIEU = layOPhieu();
  const [daKiem, setDaKiem] = useState(false);
  const [trangThai, setTrangThai] = useState<TrangThai>("cho");

  const duyet = () => {
    if (trangThai === "luu") {
      setDaKiem(false);
      setTrangThai("cho");
    } else setTrangThai(daKiem ? "luu" : "nhac");
  };

  const buocHuongDan: BuocHuongDan[] = [
    { chu: CHU.huongDan[0] ?? "", dich: "phieu-nhap", bam: false, dung: 1800 },
    {
      chu: CHU.huongDan[1] ?? "",
      dich: "o-kiem",
      lam: () => {
        setDaKiem(true);
        setTrangThai("cho");
      },
      dung: 2000,
    },
    { chu: CHU.huongDan[2] ?? "", dich: "duyet", lam: () => setTrangThai("luu"), dung: 2600 },
  ];

  return (
    <HuongDan
      buoc={buocHuongDan}
      datLai={() => {
        setDaKiem(false);
        setTrangThai("cho");
      }}
      className="max-w-152"
    >
      <div className="grid w-full max-w-152 items-center gap-5 @md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="relative grid -rotate-2 gap-2.25 overflow-hidden rounded-lg bg-white px-4 py-4.5 text-xs text-txt shadow-xl shadow-ink/15">
          <span className="mb-1 grid justify-items-center gap-0.5">
            <b className="text-sm font-semibold text-ink">{CHU.hoaDon}</b>
            <small className="text-[0.6875rem] text-mute">{CHU.kyHieu}</small>
          </span>
          {DONG_HANG.map((d) => (
            <span key={d.ten} className="flex justify-between gap-2">
              <span className="truncate">{d.ten}</span>
              <span className="tabular-nums">{d.tien}</span>
            </span>
          ))}
          {/* Khách đang kiểm ô tổng tiền thì dòng tổng trên hoá đơn sáng lên để đối chiếu. */}
          <span
            className={cn(
              "-mx-1.5 flex justify-between rounded-md border-t border-line px-1.5 pt-2 pb-0.5 font-semibold text-ink transition-colors motion-reduce:transition-none",
              daKiem && "bg-thanh-cong-nhat",
            )}
          >
            {CHU.tongCong}
            <span className="tabular-nums">{CHU.tongTien}</span>
          </span>
          <i className="absolute inset-0 animate-quet border-b-2 border-brand bg-linear-to-t from-brand/12 to-transparent to-25%" />
        </div>
        <div className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-[0.8125rem] shadow-2xl shadow-ink/15">
          <p data-hd="phieu-nhap" className="justify-self-start text-sm font-semibold">
            {CHU.phieuNhap}
          </p>
          {O_PHIEU.map((o, i) => (
            <span
              key={o.nhan}
              style={{ "--tt": i + 1 } as CSSProperties}
              className="hien-lan flex justify-between gap-2 rounded-lg border border-line px-2.5 py-1.75"
            >
              <span className="text-mute">{o.nhan}</span>
              <b className="text-right font-medium">{o.giaTri}</b>
            </span>
          ))}
          <button
            type="button"
            data-hd="o-kiem"
            aria-pressed={daKiem}
            onClick={() => {
              setDaKiem((k) => !k);
              if (trangThai === "nhac") setTrangThai("cho");
            }}
            style={{ "--tt": 4 } as CSSProperties}
            className={cn(
              "hien-lan flex justify-between gap-2 rounded-lg border px-2.5 py-1.75 text-left focus-visible:outline-offset-1",
              daKiem ? "border-thanh-cong-vien bg-thanh-cong-nhat" : "border-highlight bg-highlight-nhat/50 hover:bg-highlight-nhat",
            )}
          >
            <span className={daKiem ? "text-thanh-cong-dam" : "text-ink"}>{daKiem ? CHU.oDaKiem : CHU.oCanKiem}</span>
            <b className="text-right font-medium">{CHU.giaTriTong}</b>
          </button>
          <span className="hien-lan mt-1 flex items-center justify-between gap-2 font-medium" style={{ "--tt": 5 } as CSSProperties}>
            <span aria-live="polite" className={trangThai === "nhac" ? "text-ink" : "text-thanh-cong-dam"}>
              {trangThai === "luu" ? CHU.daLuu : trangThai === "nhac" ? CHU.nhacKiem : CHU.choDuyet}
            </span>
            <button
              type="button"
              data-hd="duyet"
              onClick={duyet}
              className={cn(
                "flex-none rounded-full border px-4 py-1.5 transition-colors motion-reduce:transition-none",
                trangThai === "luu" ? "border-line bg-white text-ink hover:bg-soft" : "border-ink bg-ink text-white hover:bg-ink/90",
              )}
            >
              {trangThai === "luu" ? CHU.lamLai : CHU.duyet}
            </button>
          </span>
        </div>
      </div>
    </HuongDan>
  );
}
