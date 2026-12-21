"use client";

import { useId, useState, type FormEvent } from "react";
import { laEmail } from "@kiosk-ai/shared/utils";
import { LOP_O_NHAP } from "@/components/ui/lop-o-nhap";
import { NutBam } from "@/components/ui/NutBam";
import { OBay } from "@/components/ui/OBay";
import { chu } from "@/lib/chu";
import { guiDuLieu } from "@/lib/gui-du-lieu";
import { kemForm } from "@/lib/kem-form";

/** Ô đăng ký nhận bài viết mới qua email, đặt trong khối nền tối (KhoiKeuGoi). Gửi về backend kèm ô bẫy chống bot; nguồn tĩnh thì báo thật là chưa ghi nhận. */
export function FormNhanTin() {
  const idO = useId();
  const [loi, setLoi] = useState("");
  const [tin, setTin] = useState("");
  const [dangGui, setDangGui] = useState(false);

  async function gui(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const o = form.elements.namedItem("email");
    if (!(o instanceof HTMLInputElement)) return;
    if (!laEmail(o.value)) {
      setLoi(chu("Email chưa đúng, bạn kiểm tra lại giúp."));
      o.focus();
      return;
    }
    setLoi("");
    setDangGui(true);
    try {
      await guiDuLieu.dangKyNhanTin(o.value.trim(), kemForm(form));
      setTin(chu("Đã ghi nhận email của bạn. Bài tổng hợp đầu tiên sẽ tới trong tháng này."));
    } catch {
      setLoi(chu("Chưa gửi được, bạn thử lại sau ít phút."));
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
          {chu("Email của bạn")}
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
          {chu("Đăng ký")}
        </NutBam>
        <OBay />
      </div>
      {loi ? (
        <p id={`${idO}-loi`} role="alert" className="text-sm text-highlight">
          {loi}
        </p>
      ) : null}
    </form>
  );
}
