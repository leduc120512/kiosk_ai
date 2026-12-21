"use client";

import { useState, useTransition } from "react";
import { layVaGhiSo } from "@/lib/so-dien-thoai";
import { soDep } from "@/lib/trang-thai";
import { BieuTuong } from "@/components/layout/bieu-tuong";

/**
 * Số điện thoại của khách, ứng viên (dữ liệu cá nhân): mặc định hiện số đã che.
 * Bấm "Hiện số" mới lấy số đầy đủ từ máy chủ, mỗi lần lấy đều ghi vào lịch sử bản ghi và nhật ký.
 */
export function SoDienThoai({ loai, ma, soChe }: { loai: "yeu-cau" | "ho-so"; ma: string; soChe: string }) {
  const [dang, batDau] = useTransition();
  const [so, datSo] = useState("");
  const [chu, datChu] = useState("");
  const NUT = "inline-flex items-center gap-1 text-xs font-medium text-brand-chu hover:underline";

  if (!so)
    return (
      <span className="inline-flex flex-wrap items-center gap-3">
        <span className="font-medium tabular-nums">{soChe}</span>
        <button
          type="button"
          disabled={dang}
          className={NUT}
          onClick={() =>
            batDau(async () => {
              const kq = await layVaGhiSo(loai, ma);
              if (!kq.ok) return datChu(kq.loi);
              datChu("");
              datSo(kq.so);
            })
          }
        >
          <BieuTuong ten="eye" className="h-3.5 w-3.5" />
          {dang ? "Đang lấy..." : "Hiện số"}
        </button>
        {chu ? <span className="text-xs text-loi">{chu}</span> : null}
      </span>
    );

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <span className="font-medium tabular-nums">{soDep(so)}</span>
      <button
        type="button"
        className={NUT}
        onClick={async () => {
          await navigator.clipboard.writeText(so).catch(() => undefined);
          datChu("Đã chép");
        }}
      >
        <BieuTuong ten="copy" className="h-3.5 w-3.5" />
        {chu || "Sao chép"}
      </button>
      <a href={`tel:${so}`} className={NUT}>
        Gọi
      </a>
    </span>
  );
}
