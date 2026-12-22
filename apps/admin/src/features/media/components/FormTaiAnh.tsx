"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CHINH } from "@/components/common/ui";

const HopTaiAnh = dynamic(() => import("./HopTaiAnh").then((m) => m.HopTaiAnh), { ssr: false });

/** Nút "Tải ảnh lên" ở hàng công cụ, bấm mới tải và mở hộp thoại. */
export function FormTaiAnh({ dsThuMuc }: { dsThuMuc: string[] }) {
  const [mo, datMo] = useState(false);
  return (
    <>
      <button type="button" className={NUT_CHINH} onClick={() => datMo(true)}>
        <BieuTuong ten="tai-len" />
        Tải ảnh lên
      </button>
      {mo ? <HopTaiAnh dsThuMuc={dsThuMuc} dong={() => datMo(false)} /> : null}
    </>
  );
}
