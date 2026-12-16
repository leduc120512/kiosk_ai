"use client";

import { useId, useState, type FormEvent } from "react";
import { laEmail } from "@kiosk-web/shared/utils";
import { LOP_O_NHAP } from "@/components/ui/lop-o-nhap";
import { NutBam } from "@/components/ui/NutBam";
import { guiDuLieu } from "@/lib/gui-du-lieu";

/** Ô đăng ký nhận bài viết mới qua email, đặt trong khối nền tối (KhoiKeuGoi). Chưa có backend thì báo thật là chưa ghi nhận. */
export function FormNhanTin() {
  const idO = useId();
  const [loi, setLoi] = useState("");
  const [tin, setTin] = useState("");
  const [dangGui, setDangGui] = useState(false);

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const o = e.currentTarget.elements.namedItem("email");
    if (!(o instanceof HTMLInputElement)) return;
    if (!laEmail(o.value)) {
      setLoi("Email chưa đúng, bạn kiểm tra lại giúp.");
      o.focus();
      return;
    }
    setLoi("");
    setDangGui(true);
    try {
      const kq = await guiDuLieu.dangKyNhanTin(o.value.trim());
      setTin(
        kq.chayThu
          ? "Trang đang chạy thử nên email của bạn chưa được ghi nhận. Mời bạn quay lại khi trang mở chính thức."
          : "Đã ghi nhận email của bạn. Bài tổng hợp đầu tiên sẽ tới trong tháng này.",
      );
    } catch {
      setLoi("Chưa gửi được, bạn thử lại sau ít phút.");
    } finally {
      setDangGui(false);
    }
  }

  if (tin) {
    return (
      <p role="status" className="rounded-xl bg-white/10 px-4 py-3 text-sm leading-relaxed sm:w-112">
        {tin}
      </p>
    );
  }
  return (
    <form onSubmit={gui} noValidate className="grid w-full gap-2 sm:w-112">
      <div className="flex flex-wrap gap-2">
        <label htmlFor={idO} className="sr-only">
          Email của bạn
        </label>
        <input
          id={idO}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="email@congty.vn"
          aria-invalid={loi ? true : undefined}
          aria-describedby={loi ? `${idO}-loi` : undefined}
          className={`${LOP_O_NHAP} min-h-12 flex-[1_1_12rem] text-ink`}
        />
        <NutBam type="submit" disabled={dangGui} className="min-h-12 bg-brand px-7 hover:bg-brand/90">
          Đăng ký
        </NutBam>
      </div>
      {loi ? (
        <p id={`${idO}-loi`} role="alert" className="text-sm text-highlight">
          {loi}
        </p>
      ) : null}
    </form>
  );
}
