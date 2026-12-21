"use client";

import { useEffect, useState } from "react";
import { useGiaoDienStore } from "@/stores";
import { khiRanh } from "@/lib/khi-ranh";
import { taiSau } from "@/lib/tai-sau";

/*
 * Hộp đăng nhập và popup liên hệ: không có trong HTML, không nằm trong JS tải lúc vào trang.
 * Vào trang xong, lúc trình duyệt rảnh thì tải trước code (khiRanh) để bấm là mở ngay; hộp chỉ dựng từ lần mở đầu (store bật cờ).
 * Bấm sớm hơn lúc đó: nút mở cũng gọi `taiHopDangNhap`, `taiHopLienHe` khi rê chuột, focus.
 * Địa chỉ có `?dang-nhap` (trang quản trị chuyển về khi chưa đăng nhập) thì mở hộp đăng nhập ngay.
 */
const { tai: taiHopDangNhap, TaiSau: HopDangNhap } = taiSau(() => import("@/features/auth/HopDangNhap").then((m) => m.HopDangNhap));
const { tai: taiHopLienHe, TaiSau: HopLienHe } = taiSau(() => import("@/features/contact/HopLienHe").then((m) => m.HopLienHe));
/** Hộp phát video: chỉ vài trang có nút xem video nên không tải trước lúc rảnh, NutVideo gọi khi rê chuột hoặc focus. */
const { tai: taiHopVideo, TaiSau: HopVideo } = taiSau(() => import("@/features/video/HopVideo").then((m) => m.HopVideo));
export { taiHopDangNhap, taiHopLienHe, taiHopVideo };

/** true từ lần đầu `mo` bật, không tắt lại. */
function useDaMoMotLan(mo: boolean) {
  const [daMo, setDaMo] = useState(mo);
  if (mo && !daMo) setDaMo(true);
  return daMo;
}

/** Đường quay lại sau khi đăng nhập: chỉ nhận đường trong trang quản trị. */
const VE_QUAN_TRI = /^\/quan-tri(?:[/?#][^\\]*)?$/;

export function CacHopTaiSau() {
  const batDangNhapVe = useGiaoDienStore((s) => s.batDangNhapVe);
  useEffect(
    () =>
      khiRanh(() => {
        void taiHopDangNhap();
        void taiHopLienHe();
      }),
    [],
  );
  // Trang quản trị chưa đăng nhập chuyển về "/?dang-nhap=<trang đang mở>": mở sẵn hộp đăng nhập, bỏ tham số khỏi thanh địa chỉ.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!q.has("dang-nhap")) return;
    const ve = q.get("dang-nhap") ?? "";
    q.delete("dang-nhap");
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${q.size ? `?${q}` : ""}${window.location.hash}`);
    batDangNhapVe(VE_QUAN_TRI.test(ve) ? ve : null);
  }, [batDangNhapVe]);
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
