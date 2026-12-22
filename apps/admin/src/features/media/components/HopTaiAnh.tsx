"use client";

import { useEffect, useState } from "react";
import { taiAnh } from "@/features/media/actions";
import { NHAN, oNhap } from "@/features/records/o-sua";
import { ChanHop, HopThoai } from "@/components/common/HopThoai";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CHINH, NUT_PHU } from "@/components/common/ui";

const MB = 1024 * 1024;

/** Hộp tải một ảnh lên thư viện: chọn tệp thì xem trước, báo ngay nếu sai loại, quá cỡ. Mô tả ảnh bắt buộc. */
export function HopTaiAnh({ dsThuMuc, dong }: { dsThuMuc: string[]; dong: () => void }) {
  const [tep, datTep] = useState<File | null>(null);
  const [xem, datXem] = useState("");
  const { dang, tb, chay } = useHanhDong();
  useEffect(() => {
    if (!tep) return datXem("");
    const u = URL.createObjectURL(tep);
    datXem(u);
    return () => URL.revokeObjectURL(u);
  }, [tep]);
  const loiTep = !tep ? "" : tep.type !== "image/webp" ? "Chỉ nhận ảnh .webp. Đổi ảnh sang .webp rồi chọn lại." : tep.size >= MB ? `Ảnh nặng ${(tep.size / MB).toFixed(1)} MB. Cần dưới 1 MB.` : "";
  return (
    <HopThoai tieuDe="Tải ảnh lên thư viện" dong={dong} khoaDong={dang} giuKhiBamNgoai>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          chay(() => taiAnh(fd), dong);
        }}
      >
        <div>
          <label
            htmlFor="tai-tep"
            className="grid min-h-40 cursor-pointer place-items-center overflow-hidden rounded-xl border-2 border-dashed border-line bg-soft/50 text-center text-sm text-ink-2 transition focus-within:border-brand hover:border-brand hover:text-brand-chu"
          >
            {xem && !loiTep ? (
              <img src={xem} alt="Xem trước ảnh đã chọn" className="max-h-52 w-full object-contain" />
            ) : (
              <span className="p-4">
                <BieuTuong ten="tai-len" className="mx-auto mb-1.5 h-6 w-6" />
                Bấm để chọn ảnh
                <span className="mt-0.5 block text-xs text-ink-3">Ảnh .webp, dưới 1 MB</span>
              </span>
            )}
            <input id="tai-tep" name="tep" type="file" accept="image/webp" required className="sr-only" onChange={(e) => datTep(e.target.files?.[0] ?? null)} />
          </label>
          {tep ? (
            <p className={`mt-1.5 text-xs break-all ${loiTep ? "text-loi" : "text-ink-3"}`} role={loiTep ? "alert" : undefined}>
              {loiTep || `${tep.name} · ${Math.round(tep.size / 1024)} KB. Bấm vào ảnh để chọn ảnh khác.`}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="tai-alt" className={NHAN}>
            Mô tả ảnh
          </label>
          <input id="tai-alt" name="alt" required className={oNhap(false)} placeholder="vd: Khách dùng kiosk tại sảnh bệnh viện" />
          <p className="mt-1.5 text-xs text-ink-3">Ảnh chụp gì, dùng cho Google và người khiếm thị.</p>
        </div>
        <div>
          <label htmlFor="tai-tm" className={NHAN}>
            Thư mục
          </label>
          <input id="tai-tm" name="thuMuc" list="ds-thu-muc" defaultValue="tai-len" className={oNhap(false)} />
          <datalist id="ds-thu-muc">
            {dsThuMuc.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
        <DongThongBao tb={tb} />
        <ChanHop>
          <button type="button" className={NUT_PHU} disabled={dang} onClick={dong}>
            Huỷ
          </button>
          <button type="submit" className={NUT_CHINH} disabled={dang || !tep || !!loiTep}>
            {dang ? "Đang tải lên..." : "Tải lên"}
          </button>
        </ChanHop>
      </form>
    </HopThoai>
  );
}
