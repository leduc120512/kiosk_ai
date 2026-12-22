"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CHINH } from "./ui";

/** Tải lại dữ liệu của trang (không tải lại cả trình duyệt). */
export function NutThuLai() {
  const r = useRouter();
  const [dang, batDau] = useTransition();
  return (
    <button type="button" className={NUT_CHINH} disabled={dang} onClick={() => batDau(() => r.refresh())}>
      <BieuTuong ten="lam-moi" />
      {dang ? "Đang thử lại..." : "Thử lại"}
    </button>
  );
}
