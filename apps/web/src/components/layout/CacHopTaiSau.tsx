"use client";

import { useEffect, useState } from "react";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { khiRanh } from "@/lib/khi-ranh";
import { taiSau } from "@/lib/tai-sau";

/*
 * Hộp đăng nhập và popup liên hệ: không có trong HTML, không nằm trong JS tải lúc vào trang.
 * Vào trang xong, lúc trình duyệt rảnh thì tải trước code (khiRanh) để bấm là mở ngay; hộp chỉ dựng từ lần mở đầu (store bật cờ).
 * Bấm sớm hơn lúc đó: nút mở cũng gọi `taiHopDangNhap`, `taiHopLienHe` khi rê chuột, focus.
 */
const { tai: taiHopDangNhap, TaiSau: HopDangNhap } = taiSau(() => import("@/features/dang-nhap/HopDangNhap").then((m) => m.HopDangNhap));
const { tai: taiHopLienHe, TaiSau: HopLienHe } = taiSau(() => import("@/features/lien-he/HopLienHe").then((m) => m.HopLienHe));
/** Hộp phát video: chỉ vài trang có nút xem video nên không tải trước lúc rảnh, NutVideo gọi khi rê chuột hoặc focus. */
const { tai: taiHopVideo, TaiSau: HopVideo } = taiSau(() => import("@/features/video/HopVideo").then((m) => m.HopVideo));
export { taiHopDangNhap, taiHopLienHe, taiHopVideo };

/** true từ lần đầu `mo` bật, không tắt lại. */
function useDaMoMotLan(mo: boolean) {
  const [daMo, setDaMo] = useState(mo);
  if (mo && !daMo) setDaMo(true);
  return daMo;
}

export function CacHopTaiSau() {
  useEffect(
    () =>
      khiRanh(() => {
        void taiHopDangNhap();
        void taiHopLienHe();
      }),
    [],
  );
  const daMoDangNhap = useDaMoMotLan(useGiaoDienStore((s) => s.moDangNhap));
  const daMoLienHe = useDaMoMotLan(useGiaoDienStore((s) => s.moLienHe));
  const daMoVideo = useDaMoMotLan(useGiaoDienStore((s) => s.video !== null));
  return (
    <>
      {daMoDangNhap ? <HopDangNhap /> : null}
      {daMoLienHe ? <HopLienHe /> : null}
      {daMoVideo ? <HopVideo /> : null}
    </>
  );
}
