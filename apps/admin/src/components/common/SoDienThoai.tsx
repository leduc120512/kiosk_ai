"use client";

import { useState, useTransition } from "react";
import { layVaGhiEmail, layVaGhiSo } from "@/lib/so-dien-thoai";
import { soDep } from "@/lib/trang-thai";
import { NutChep } from "./NutChep";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { goiAnToan } from "@/lib/goi-an-toan";

/**
 * Số điện thoại của khách, ứng viên, email của ứng viên (dữ liệu cá nhân): mặc định hiện bản đã che.
 * Bấm "Hiện" mới lấy bản đầy đủ từ máy chủ, mỗi lần lấy đều ghi vào lịch sử bản ghi và nhật ký.
 */
export function SoDienThoai({ loai, ma, soChe, la = "so" }: { loai: "yeu-cau" | "ho-so"; ma: string; soChe: string; la?: "so" | "email" }) {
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
              const kq = await goiAnToan(() => (la === "email" ? layVaGhiEmail(ma) : layVaGhiSo(loai, ma)));
              if (!kq.ok) return datChu(kq.loi);
              datChu("");
              datSo(kq.so);
            })
          }
        >
          <BieuTuong ten="eye" className="h-3.5 w-3.5" />
          {dang ? "Đang lấy..." : la === "email" ? "Hiện email" : "Hiện số"}
        </button>
        {chu ? <span className="text-xs text-loi">{chu}</span> : null}
      </span>
    );

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <span className="font-medium tabular-nums">{la === "email" ? so : soDep(so)}</span>
      <NutChep chu={so} ten="Sao chép" nhan={la === "email" ? "Sao chép email" : "Sao chép số điện thoại"} className={`${NUT} [&_svg]:h-3.5 [&_svg]:w-3.5`} />
      <a href={`${la === "email" ? "mailto" : "tel"}:${so}`} className={NUT}>
        {la === "email" ? "Gửi thư" : "Gọi"}
      </a>
    </span>
  );
}
