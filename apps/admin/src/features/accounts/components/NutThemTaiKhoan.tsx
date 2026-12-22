"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CHINH } from "@/components/common/ui";

const HopThemTaiKhoan = dynamic(() => import("./HopTaiKhoan").then((m) => m.HopThemTaiKhoan), { ssr: false });

/** Nút "Thêm tài khoản" ở hàng công cụ, bấm mới tải và mở ngăn kéo bên phải. */
export function NutThemTaiKhoan() {
  const [mo, datMo] = useState(false);
  return (
    <>
      <button type="button" className={NUT_CHINH} onClick={() => datMo(true)}>
        <BieuTuong ten="plus" />
        Thêm tài khoản
      </button>
      {mo ? <HopThemTaiKhoan dong={() => datMo(false)} /> : null}
    </>
  );
}
