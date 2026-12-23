"use client";

import { useActionState, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MAT_KHAU_TOI_THIEU as TOI_THIEU } from "@kiosk-ai/shared/schema";
import { doiMatKhau } from "@/features/auth/actions";

const O = "h-11 w-full rounded-xl border border-line bg-the px-3.5 pr-16 text-base text-ink focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

interface OMatKhauProps {
  ten: "matKhauCu" | "matKhauMoi" | "nhapLai";
  nhan: string;
  giaTri: string;
  doi: (v: string) => void;
  moi?: boolean;
  tuChon?: boolean;
  moTa?: string;
}

/** Ô mật khẩu có nút Hiện, Ẩn. */
function OMatKhau({ ten, nhan, giaTri, doi, moi = false, tuChon = false, moTa }: OMatKhauProps) {
  const [hien, datHien] = useState(false);
  return (
    <div>
      <label htmlFor={ten} className="mb-1.5 block text-sm font-medium text-ink-2">
        {nhan}
      </label>
      <div className="relative">
        <input
          id={ten}
          name={ten}
          type={hien ? "text" : "password"}
          value={giaTri}
          onChange={(e) => doi(e.target.value)}
          autoComplete={moi ? "new-password" : "current-password"}
          autoCapitalize="none"
          spellCheck={false}
          maxLength={200}
          autoFocus={tuChon}
          aria-describedby={moTa}
          className={O}
        />
        <button
          type="button"
          aria-pressed={hien}
          aria-label={`${hien ? "Ẩn" : "Hiện"} ${nhan.toLowerCase()}`}
          onClick={() => datHien((v) => !v)}
          className="absolute top-1/2 right-1.5 h-8 -translate-y-1/2 rounded-lg px-2.5 text-sm font-medium text-brand-chu hover:bg-brand-nhat"
        >
          {hien ? "Ẩn" : "Hiện"}
        </button>
      </div>
    </div>
  );
}

/** Một điều kiện: chưa đạt là vòng tròn rỗng, đạt thì dấu tích xanh. */
function DieuKien({ dat, children }: { dat: boolean; children: React.ReactNode }) {
  return (
    <li className={`flex items-center gap-2 transition-colors ${dat ? "text-ok" : "text-ink-3"}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0 fill-none stroke-current stroke-[1.6]">
        <circle cx="8" cy="8" r="6.5" />
        {dat ? <path d="m5.2 8.2 2 2 3.6-4.2" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <span>
        {children}
        <span className="sr-only">{dat ? " (đạt)" : " (chưa đạt)"}</span>
      </span>
    </li>
  );
}

/**
 * Đổi mật khẩu của chính mình. Ô giữ giá trị trong state nên backend báo lỗi thì không mất chữ đã gõ.
 * Ô tên đăng nhập ẩn để trình quản lý mật khẩu lưu đúng tài khoản.
 */
export function FormDoiMatKhau({ taiKhoan, tam }: { taiKhoan: string; tam: boolean }) {
  const [loiMayChu, gui, dangGui] = useActionState(doiMatKhau, null);
  const [cu, datCu] = useState("");
  const [moi, datMoi] = useState("");
  const [lai, datLai] = useState("");
  const [loiO, datLoiO] = useState("");
  const form = useRef<HTMLFormElement>(null);

  const dk = {
    dai: moi.length >= TOI_THIEU && moi.trim() !== "",
    ten: moi !== "" && !moi.toLowerCase().includes(taiKhoan.toLowerCase()),
    khac: moi !== "" && moi !== cu,
    khop: lai !== "" && lai === moi,
  };
  const du = !!cu && dk.dai && dk.ten && dk.khac && dk.khop;
  const chon = (ten: OMatKhauProps["ten"]) => form.current?.querySelector<HTMLInputElement>(`#${ten}`)?.focus();
  const doiO = (dat: (v: string) => void) => (v: string) => {
    dat(v);
    datLoiO("");
  };

  /** Enter: còn ô trống phía sau thì xuống ô đó, đủ rồi thì gửi. */
  const enter = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing || !(e.target instanceof HTMLInputElement)) return;
    const o = [...e.currentTarget.querySelectorAll<HTMLInputElement>("input[id]")];
    const sau = o.slice(o.indexOf(e.target) + 1).find((x) => !x.value);
    if (!sau) return;
    e.preventDefault();
    sau.focus();
  };

  const kiem = (e: FormEvent<HTMLFormElement>) => {
    const sai: [boolean, OMatKhauProps["ten"], string][] = [
      [!cu, "matKhauCu", "Nhập mật khẩu hiện tại."],
      [!(dk.dai && dk.ten && dk.khac), "matKhauMoi", "Mật khẩu mới chưa đạt đủ điều kiện bên dưới."],
      [!dk.khop, "nhapLai", "Hai lần nhập mật khẩu mới không khớp."],
    ];
    const dau = sai.find(([s]) => s);
    if (!dau) return;
    e.preventDefault();
    datLoiO(dau[2]);
    chon(dau[1]);
  };

  const loi = loiO || (dangGui ? "" : loiMayChu);
  return (
    <form ref={form} action={gui} onSubmit={kiem} onKeyDown={enter} noValidate className="space-y-4">
      <input type="text" name="taiKhoan" value={taiKhoan} autoComplete="username" readOnly hidden />
      <OMatKhau ten="matKhauCu" nhan={tam ? "Mật khẩu tạm" : "Mật khẩu hiện tại"} giaTri={cu} doi={doiO(datCu)} tuChon />
      <OMatKhau ten="matKhauMoi" nhan="Mật khẩu mới" giaTri={moi} doi={doiO(datMoi)} moi moTa="dieu-kien" />
      <OMatKhau ten="nhapLai" nhan="Nhập lại mật khẩu mới" giaTri={lai} doi={doiO(datLai)} moi />
      <ul id="dieu-kien" className="grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
        <DieuKien dat={dk.dai}>Ít nhất {TOI_THIEU} ký tự</DieuKien>
        <DieuKien dat={dk.ten}>Không chứa tên đăng nhập</DieuKien>
        <DieuKien dat={dk.khac}>Khác {tam ? "mật khẩu tạm" : "mật khẩu hiện tại"}</DieuKien>
        <DieuKien dat={dk.khop}>Hai lần nhập khớp nhau</DieuKien>
      </ul>
      {loi ? (
        <p role="alert" className="rounded-xl bg-loi-nhat px-3.5 py-2.5 text-sm text-loi">
          {loi}
        </p>
      ) : null}
      <button type="submit" disabled={dangGui || !du} className="h-12 w-full rounded-xl bg-brand-dam text-base font-medium text-tren-brand transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-60">
        {dangGui ? "Đang lưu..." : tam ? "Lưu và vào quản trị" : "Đổi mật khẩu"}
      </button>
    </form>
  );
}
