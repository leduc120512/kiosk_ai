"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useGiaoDienStore } from "@/stores";
import { laySite } from "@kiosk-ai/shared/utils";
import { NutBam } from "@/components/ui/NutBam";
import { chu, chuNoi } from "@/lib/chu";
import { danhThucMayChu } from "@/lib/phien-quan-tri";

/**
 * Hộp đăng nhập trang quản trị (CSR), cửa đăng nhập duy nhất: quản trị không có màn đăng nhập riêng.
 * Gửi tới POST /quan-tri/phien (app quản trị, cùng địa chỉ với web): đúng thì cookie phiên httpOnly được đặt cho /quan-tri
 * rồi chuyển vào Bảng tin (hoặc trang đang mở dở lúc hết phiên, hoặc trang đổi mật khẩu nếu đang dùng mật khẩu tạm).
 * Tiêu đề trong hộp dùng h2 để trang vẫn chỉ có một h1.
 */
export function HopDangNhap() {
  const mo = useGiaoDienStore((s) => s.moDangNhap);
  const tat = useGiaoDienStore((s) => s.tatDangNhap);
  const ve = useGiaoDienStore((s) => s.veDangNhap);
  const hop = useRef<HTMLDialogElement>(null);
  const oTaiKhoan = useRef<HTMLInputElement>(null);
  const oMatKhau = useRef<HTMLInputElement>(null);
  const [loi, setLoi] = useState("");
  const [tin, setTin] = useState("");
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const [dangGui, setDangGui] = useState(false);

  useEffect(() => {
    const d = hop.current;
    if (!d) return;
    if (mo && !d.open) {
      d.showModal();
      // Mặc định trình duyệt chọn nút Đóng (nút đầu tiên trong hộp): đưa con trỏ vào ô tên để gõ được ngay.
      oTaiKhoan.current?.focus();
      danhThucMayChu();
    }
    if (!mo && d.open) d.close();
  }, [mo]);

  /** Enter ở ô tên: chưa có mật khẩu thì xuống ô mật khẩu, có rồi (trình duyệt tự điền) thì gửi luôn. */
  function enterOTen(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter" || e.nativeEvent.isComposing || oMatKhau.current?.value) return;
    e.preventDefault();
    oMatKhau.current?.focus();
  }

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (dangGui) return;
    const f = new FormData(e.currentTarget);
    const taiKhoan = String(f.get("taiKhoan") ?? "").trim();
    const matKhau = String(f.get("matKhau") ?? "");
    setTin("");
    if (!taiKhoan) {
      oTaiKhoan.current?.focus();
      return setLoi(chu("Bạn nhập tên đăng nhập."));
    }
    if (!matKhau) {
      oMatKhau.current?.focus();
      return setLoi(chu("Bạn nhập mật khẩu."));
    }
    setLoi("");
    setDangGui(true);
    try {
      const res = await fetch("/quan-tri/phien", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ taiKhoan, matKhau, ghiNho: f.get("ghiNho") === "on" }),
      });
      // Câu lỗi (sai mật khẩu, bị khoá, nhập sai quá số lần) do máy chủ viết sẵn.
      const kq = (await res.json().catch(() => ({}))) as { doiMatKhau?: boolean; loi?: string };
      if (!res.ok) {
        setLoi(kq.loi || chu("Chưa đăng nhập được, thử lại sau."));
        setDangGui(false);
        oMatKhau.current?.select();
        return;
      }
      // Giữ nút ở trạng thái đang vào tới khi trang quản trị mở.
      window.location.assign(kq.doiMatKhau ? "/quan-tri/doi-mat-khau" : (ve ?? "/quan-tri"));
    } catch {
      setLoi(chu("Chưa đăng nhập được, kiểm tra mạng rồi thử lại."));
      setDangGui(false);
    }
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
        setDangGui(false);
      }}
      onClick={(e) => e.target === hop.current && tat()}
      className="hop-hien m-auto max-h-[calc(100svh-2rem)] w-[min(30rem,calc(100%-2rem))] overflow-auto rounded-3xl p-0 shadow-2xl backdrop:bg-ink/50 sm:w-[min(55rem,calc(100%-2rem))]"
    >
      <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Cột giới thiệu: chỉ giao diện web. Dùng <p> thay heading để hộp chỉ có một h2. */}
        <aside className="relative hidden content-between gap-8 overflow-hidden bg-soft p-9 sm:grid">
          <Image
            src="/images/logo-kiosk-ai.webp"
            alt={laySite().tenDayDu}
            width={161}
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
            {chu("Tên đăng nhập")}
            <input
              ref={oTaiKhoan}
              name="taiKhoan"
              onKeyDown={enterOTen}
              enterKeyHint="next"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={100}
              placeholder={chu("Nhập tên đăng nhập")}
              className="min-h-11 rounded-xl border border-line px-3 text-base placeholder:text-cham"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-txt">
            {chu("Mật khẩu")}
            <span className="relative">
              <input
                ref={oMatKhau}
                name="matKhau"
                enterKeyHint="go"
                type={hienMatKhau ? "text" : "password"}
                autoComplete="current-password"
                maxLength={200}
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
                setTin(chu("Liên hệ quản trị viên của đơn vị bạn để được đặt lại mật khẩu."));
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
          <NutBam type="submit" disabled={dangGui} className="min-h-12 w-full text-base">
            {dangGui ? chu("Đang vào...") : chu("Đăng nhập")}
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
