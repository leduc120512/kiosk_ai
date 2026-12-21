"use client";

import Link from "next/link";
import { useState } from "react";
import type { TaiKhoan } from "@/lib/kieu";
import { ngayGio } from "@/lib/dinh-dang";
import { datLaiMatKhau, doiHoTen, khoaTaiKhoan, xoaTaiKhoan } from "@/features/accounts/actions";
import { oNhap } from "@/features/records/o-sua";
import { AnhChu } from "@/components/common/AnhChu";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { DONG, TD } from "@/components/layout/Bang";
import { NHAN_VANG, NHAN_XAM, NHAN_XANH, NUT_CHINH, NUT_PHU } from "@/components/common/ui";
import { matKhauTam } from "./mat-khau-tam";

type Mo = null | "ten" | "mat-khau" | "xoa";

const NUT = "rounded-md px-2 py-1 text-xs font-medium text-ink-2 transition hover:bg-soft hover:text-ink disabled:opacity-40";
/** Nút viền đỏ (như nút Xoá của ERP, cùng kiểu ở màn sửa bài). */
const NUT_XOA = "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-loi/40 bg-the px-4 text-sm font-medium text-loi transition hover:bg-loi-nhat disabled:cursor-not-allowed disabled:opacity-40";

/**
 * Một dòng tài khoản và các thao tác: sửa họ tên, đặt lại mật khẩu, khoá, mở khoá, xoá (hỏi lại trước khi xoá).
 * Dòng của chính mình chỉ sửa họ tên và đổi mật khẩu (backend cũng chặn tự khoá, tự xoá).
 */
export function HangTaiKhoan({ tk, laToi }: { tk: TaiKhoan; laToi: boolean }) {
  const [mo, datMo] = useState<Mo>(null);
  const [ten, datTen] = useState(tk.hoTen);
  const [mk, datMk] = useState("");
  const { dang, tb, datTb, chay } = useHanhDong();
  const khoa = tk.trangThai === "da-khoa";
  const bat = (m: Mo) => {
    datTb(null);
    datMo(mo === m ? null : m);
    if (m === "mat-khau") datMk(matKhauTam());
  };
  const o = oNhap(false);

  return (
    <>
      <tr className={DONG}>
        <td className={TD}>
          <span className="flex items-center gap-2.5">
            <AnhChu ten={tk.hoTen} />
            <span className="min-w-0">
              <span className="block font-medium text-ink">
                {tk.hoTen}
                {laToi ? <span className="ml-1.5 text-xs font-normal text-ink-3">(bạn)</span> : null}
              </span>
              <span className="block text-xs text-ink-3">{tk.taiKhoan}</span>
            </span>
          </span>
        </td>
        <td className={`${TD} whitespace-nowrap`}>
          {khoa ? <span className={NHAN_XAM}>Đã khoá</span> : tk.phaiDoiMatKhau ? <span className={NHAN_VANG}>Chờ đổi mật khẩu</span> : <span className={NHAN_XANH}>Hoạt động</span>}
        </td>
        <td className={`${TD} whitespace-nowrap text-ink-2 tabular-nums`}>{tk.dangNhapLuc ? ngayGio(tk.dangNhapLuc) : <span className="text-ink-3">Chưa đăng nhập</span>}</td>
        <td className={`${TD} text-ink-2`}>
          <span className="block whitespace-nowrap tabular-nums">{ngayGio(tk.taoLuc)}</span>
          <span className="block text-xs text-ink-3">{tk.taoBoi}</span>
        </td>
        <td className={`${TD} text-right whitespace-nowrap`}>
          <button type="button" className={NUT} onClick={() => bat("ten")} aria-expanded={mo === "ten"}>
            Sửa tên
          </button>
          {laToi ? (
            <Link href="/doi-mat-khau" className={NUT}>
              Đổi mật khẩu
            </Link>
          ) : (
            <>
              <button type="button" className={NUT} onClick={() => bat("mat-khau")} aria-expanded={mo === "mat-khau"}>
                Đặt lại mật khẩu
              </button>
              <button type="button" className={NUT} disabled={dang} onClick={() => chay(() => khoaTaiKhoan(tk.id, !khoa))}>
                {khoa ? "Mở khoá" : "Khoá"}
              </button>
              <button type="button" className={`${NUT} hover:text-loi`} onClick={() => bat("xoa")} aria-expanded={mo === "xoa"}>
                Xoá
              </button>
            </>
          )}
          {!mo && tb ? (
            <span className="mt-1 block text-right">
              <DongThongBao tb={tb} />
            </span>
          ) : null}
        </td>
      </tr>
      {mo ? (
        <tr className="border-b border-line-nhat bg-soft/50">
          <td colSpan={5} className="px-4 py-3">
            {mo === "ten" ? (
              <form
                className="flex flex-wrap items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  chay(() => doiHoTen(tk.id, ten), () => datMo(null));
                }}
              >
                <label htmlFor={`ten-${tk.id}`} className="text-sm text-ink-2">
                  Họ tên
                </label>
                <input id={`ten-${tk.id}`} className={`${o} max-w-xs`} value={ten} onChange={(e) => datTen(e.target.value)} required maxLength={120} />
                <button type="submit" disabled={dang} className={NUT_CHINH}>
                  Lưu
                </button>
                <button type="button" className={NUT_PHU} onClick={() => datMo(null)}>
                  Thôi
                </button>
                <DongThongBao tb={tb} />
              </form>
            ) : mo === "mat-khau" ? (
              <form
                className="flex flex-wrap items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  chay(() => datLaiMatKhau(tk.id, mk), () => datMo(null));
                }}
              >
                <label htmlFor={`mk-${tk.id}`} className="text-sm text-ink-2">
                  Mật khẩu tạm mới
                </label>
                <input id={`mk-${tk.id}`} className={`${o} max-w-xs font-mono`} value={mk} onChange={(e) => datMk(e.target.value)} autoComplete="off" spellCheck={false} required minLength={10} maxLength={200} />
                <button type="submit" disabled={dang} className={NUT_CHINH}>
                  Đặt lại
                </button>
                <button type="button" className={NUT_PHU} onClick={() => datMo(null)}>
                  Thôi
                </button>
                <span className="w-full text-xs text-ink-3">Chép mật khẩu này gửi riêng cho {tk.hoTen}. Họ bị đăng xuất khỏi mọi máy và phải đổi mật khẩu khi đăng nhập lại.</span>
                <DongThongBao tb={tb} />
              </form>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-ink">
                  Xoá tài khoản <strong>{tk.taiKhoan}</strong>? Người này không đăng nhập được nữa; nhật ký cũ vẫn giữ tên họ.
                </span>
                <button type="button" disabled={dang} className={NUT_XOA} onClick={() => chay(() => xoaTaiKhoan(tk.id))}>
                  Xoá
                </button>
                <button type="button" className={NUT_PHU} onClick={() => datMo(null)}>
                  Thôi
                </button>
                <DongThongBao tb={tb} />
              </div>
            )}
          </td>
        </tr>
      ) : null}
    </>
  );
}
