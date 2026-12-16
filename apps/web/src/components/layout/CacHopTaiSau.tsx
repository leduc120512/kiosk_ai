"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";

/*
 * Hộp đăng nhập và popup liên hệ: không có trong HTML, không nằm trong JS tải lúc vào trang.
 * Lần đầu có người mở (store bật cờ) mới tải code của hộp đó, từ đó giữ lại để mở lại tức thì.
 * Nút mở gọi trước `taiHopDangNhap`, `taiHopLienHe` khi rê chuột, focus, để lúc bấm code đã về.
 */
export const taiHopDangNhap = () => import("@/features/dang-nhap/HopDangNhap");
export const taiHopLienHe = () => import("@/features/lien-he/HopLienHe");

const HopDangNhap = dynamic(() => taiHopDangNhap().then((m) => m.HopDangNhap), { ssr: false });
const HopLienHe = dynamic(() => taiHopLienHe().then((m) => m.HopLienHe), { ssr: false });

/** true từ lần đầu `mo` bật, không tắt lại. */
function useDaMoMotLan(mo: boolean) {
  const [daMo, setDaMo] = useState(mo);
  if (mo && !daMo) setDaMo(true);
  return daMo;
}

export function CacHopTaiSau() {
  const daMoDangNhap = useDaMoMotLan(useGiaoDienStore((s) => s.moDangNhap));
  const daMoLienHe = useDaMoMotLan(useGiaoDienStore((s) => s.moLienHe));
  return (
    <>
      {daMoDangNhap ? <HopDangNhap /> : null}
      {daMoLienHe ? <HopLienHe /> : null}
    </>
  );
}
