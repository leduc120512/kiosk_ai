"use client";

import { useState } from "react";
import { taoTaiKhoan } from "@/features/accounts/actions";
import { NHAN, oNhap } from "@/features/records/o-sua";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { NUT_CHINH, NUT_PHU, THE } from "@/components/common/ui";
import { matKhauTam } from "./mat-khau-tam";

/**
 * Thẻ "Thêm tài khoản": tên đăng nhập, họ tên, mật khẩu tạm. Người được tạo phải đổi mật khẩu ở lần đăng nhập đầu,
 * nên mật khẩu tạm hiện rõ (không che) để người tạo chép gửi riêng cho họ.
 */
export function FormTaoTaiKhoan() {
  const trong = { taiKhoan: "", hoTen: "", matKhau: "" };
  const [v, datV] = useState(trong);
  const { dang, tb, chay } = useHanhDong();
  const o = oNhap(false);
  return (
    <section className={`overflow-hidden ${THE}`}>
      <header className="border-b border-line px-5 py-4">
        <h2 className="font-semibold text-ink">Thêm tài khoản</h2>
        <p className="mt-0.5 text-xs text-ink-2">Gửi tên đăng nhập và mật khẩu tạm cho người dùng qua kênh riêng. Lần đăng nhập đầu họ phải đổi mật khẩu.</p>
      </header>
      <form
        className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          chay(() => taoTaiKhoan(v), () => datV(trong));
        }}
      >
        <div>
          <label htmlFor="tk-moi" className={NHAN}>
            Tên đăng nhập
          </label>
          <input id="tk-moi" className={o} value={v.taiKhoan} onChange={(e) => datV({ ...v, taiKhoan: e.target.value.toLowerCase() })} placeholder="vd: lan.nguyen" autoComplete="off" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={40} pattern="[a-z0-9._\-]{3,40}" title="3 tới 40 ký tự: chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang" />
        </div>
        <div>
          <label htmlFor="tk-ten" className={NHAN}>
            Họ tên
          </label>
          <input id="tk-ten" className={o} value={v.hoTen} onChange={(e) => datV({ ...v, hoTen: e.target.value })} placeholder="Nguyễn Thị Lan" autoComplete="off" required maxLength={120} />
        </div>
        <div>
          <label htmlFor="tk-mk" className={NHAN}>
            Mật khẩu tạm
          </label>
          <div className="flex gap-2">
            <input id="tk-mk" className={`${o} font-mono`} value={v.matKhau} onChange={(e) => datV({ ...v, matKhau: e.target.value })} autoComplete="off" spellCheck={false} required minLength={10} maxLength={200} />
            <button type="button" className={`${NUT_PHU} shrink-0 px-3`} onClick={() => datV({ ...v, matKhau: matKhauTam() })}>
              Tạo
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
          <DongThongBao tb={tb} />
          <button type="submit" disabled={dang} className={`${NUT_CHINH} ml-auto`}>
            {dang ? "Đang tạo..." : "Thêm tài khoản"}
          </button>
        </div>
      </form>
    </section>
  );
}
