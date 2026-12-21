"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useGiaoDienStore } from "@kiosk-ai/shared/stores";
import { laEmail, laSoDienThoai, laySite } from "@kiosk-ai/shared/utils";
import { NutBam } from "@/components/ui/NutBam";
import { chu, chuNoi } from "@/lib/chu";

/**
 * Hộp đăng nhập (CSR). Hiện chỉ là giao diện: chưa nối máy chủ, không gửi thông tin đi đâu.
 * Tiêu đề trong hộp dùng h2 để trang vẫn chỉ có một h1.
 */
export function HopDangNhap() {
  const mo = useGiaoDienStore((s) => s.moDangNhap);
  const tat = useGiaoDienStore((s) => s.tatDangNhap);
  const hop = useRef<HTMLDialogElement>(null);
  const [loi, setLoi] = useState("");
  const [tin, setTin] = useState("");
  const [hienMatKhau, setHienMatKhau] = useState(false);

  useEffect(() => {
    const d = hop.current;
    if (!d) return;
    if (mo && !d.open) d.showModal();
    if (!mo && d.open) d.close();
  }, [mo]);

  function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const tk = String(f.get("taiKhoan") ?? "").trim();
    const mk = String(f.get("matKhau") ?? "");
    setTin("");
    if (!tk) return setLoi(chu("Bạn nhập email hoặc số điện thoại."));
    if (!laEmail(tk) && !laSoDienThoai(tk)) return setLoi(chu("Email hoặc số điện thoại chưa đúng."));
    if (!mk) return setLoi(chu("Bạn nhập mật khẩu."));
    setLoi("");
    setTin(chu("Bản giao diện chưa nối máy chủ đăng nhập, thông tin không gửi đi đâu."));
  }

  return (
    <dialog
      ref={hop}
      aria-labelledby="tieu-de-dang-nhap"
      onClose={() => {
        tat();
        setLoi("");
        setTin("");
        setHienMatKhau(false);
      }}
      onClick={(e) => e.target === hop.current && tat()}
      className="hop-hien m-auto max-h-[calc(100svh-2rem)] w-[min(30rem,calc(100%-2rem))] overflow-auto rounded-3xl p-0 shadow-2xl backdrop:bg-ink/50 sm:w-[min(55rem,calc(100%-2rem))]"
    >
      <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Cột giới thiệu: chỉ giao diện web. Dùng <p> thay heading để hộp chỉ có một h2. */}
        <aside className="relative hidden content-between gap-8 overflow-hidden bg-soft p-9 sm:grid">
          <Image
            src="/images/logo.webp"
            alt={laySite().tenDayDu}
            width={164}
            height={50}
            className="relative h-11.5 w-auto justify-self-start"
          />
          <div className="relative">
            <p className="text-xl font-bold tracking-tight">{chu("Trang quản trị Kiosk AI")}</p>
            <p className="mt-2.5 text-[0.9375rem] text-txt">
              {chu("Theo dõi câu hỏi người dùng, cập nhật kho kiến thức và quản lý kiosk ở một nơi.")}
            </p>
          </div>
          <ul className="relative grid gap-3 text-sm text-txt">
            <li className="dau-tich">{chu("Xem câu AI chưa trả lời được")}</li>
            <li className="dau-tich">{chu("Nạp thêm tài liệu hướng dẫn")}</li>
            <li className="dau-tich">{chu("Theo dõi kiosk đang chạy")}</li>
          </ul>
        </aside>
        <form onSubmit={gui} noValidate className="relative grid content-start gap-4 px-6 pt-13 pb-7 sm:px-9 sm:pt-11">
          <button
            type="button"
            onClick={tat}
            aria-label={chu("Đóng")}
            className="absolute top-3 right-3 grid size-10 place-items-center rounded-full text-mute transition hover:bg-soft hover:text-ink"
          >
            {/* Cùng biểu tượng với các hộp thoại khác (ký tự ✕ đổi hình theo font từng máy). */}
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <div>
            <h2 id="tieu-de-dang-nhap" className="text-xl">
              {chu("Đăng nhập")}
            </h2>
            <p className="mt-1 text-sm text-mute">{chu("Dùng tài khoản Kiosk AI cấp cho đơn vị bạn.")}</p>
          </div>
          <label className="grid gap-1.5 text-sm font-medium text-txt">
            {chu("Email hoặc số điện thoại")}
            <input
              name="taiKhoan"
              autoComplete="username"
              placeholder={chu("ban@congty.vn")}
              className="min-h-11 rounded-xl border border-line px-3 text-base placeholder:text-cham"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-txt">
            {chu("Mật khẩu")}
            <span className="relative">
              <input
                name="matKhau"
                type={hienMatKhau ? "text" : "password"}
                autoComplete="current-password"
                placeholder={chu("Nhập mật khẩu")}
                className="min-h-11 w-full rounded-xl border border-line px-3 pr-18 text-base"
              />
              <button
                type="button"
                aria-pressed={hienMatKhau}
                onClick={() => setHienMatKhau((v) => !v)}
                className="absolute top-1/2 right-1 min-h-9 -translate-y-1/2 rounded-lg px-3 text-brand hover:bg-brand-nhat"
              >
                {hienMatKhau ? chu("Ẩn") : chu("Hiện")}
              </button>
            </span>
          </label>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
              <input type="checkbox" name="ghiNho" defaultChecked className="size-4.5 accent-brand" />
              {chu("Ghi nhớ đăng nhập")}
            </label>
            <button
              type="button"
              className="font-medium text-brand hover:underline"
              onClick={() => {
                setLoi("");
                setTin(chu("Bản thật sẽ gửi liên kết đặt lại mật khẩu về email của bạn."));
              }}
            >
              {chu("Quên mật khẩu?")}
            </button>
          </div>
          {loi ? (
            <p className="text-sm text-loi" aria-live="polite">
              {loi}
            </p>
          ) : null}
          {tin ? (
            <p className="rounded-xl bg-brand-nhat p-3 text-sm text-txt" aria-live="polite">
              {tin}
            </p>
          ) : null}
          <NutBam type="submit" className="min-h-12 w-full text-base">
            {chu("Đăng nhập")}
          </NutBam>
          <p className="text-center text-sm text-mute">
            {chuNoi("Chưa có tài khoản? {link}", {
              link: (
                <Link href="/#lien-he" onClick={tat} className="font-medium text-brand hover:underline">
                  {chu("Đăng ký dùng thử")}
                </Link>
              ),
            })}
          </p>
        </form>
      </div>
    </dialog>
  );
}
