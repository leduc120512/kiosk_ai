"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { TaiKhoan } from "@/lib/kieu";
import { ngayGio, tenNguoiLam } from "@/lib/dinh-dang";
import { khoaTaiKhoan, xoaTaiKhoan } from "@/features/accounts/actions";
import { AnhChu } from "@/components/common/AnhChu";
import { HopXacNhan } from "@/components/common/HopThoai";
import { MenuThaoTac, type MucThaoTac } from "@/components/common/MenuThaoTac";
import { COT_PHU, DONG, TD } from "@/components/layout/Bang";
import { NHAN_VANG, NHAN_XAM, NHAN_XANH } from "@/components/common/ui";

const HopSuaTen = dynamic(() => import("./HopTaiKhoan").then((m) => m.HopSuaTen), { ssr: false });
const HopDatLaiMatKhau = dynamic(() => import("./HopTaiKhoan").then((m) => m.HopDatLaiMatKhau), { ssr: false });

type Mo = null | "ten" | "mat-khau" | "khoa" | "xoa";

/**
 * Một dòng tài khoản. Mọi thao tác nằm trong nút ba chấm, mỗi việc mở một hộp thoại riêng (khoá, xoá hỏi lại trước).
 * Dòng của chính mình chỉ sửa họ tên và đổi mật khẩu (backend cũng chặn tự khoá, tự xoá).
 */
export function HangTaiKhoan({ tk, laToi }: { tk: TaiKhoan; laToi: boolean }) {
  const [mo, datMo] = useState<Mo>(null);
  const dong = () => datMo(null);
  const khoa = tk.trangThai === "da-khoa";
  const muc: MucThaoTac[] = [
    { ten: "Sửa họ tên", icon: "pen", lam: () => datMo("ten") },
    ...(laToi
      ? [{ ten: "Đổi mật khẩu", icon: "chia-khoa", href: "/doi-mat-khau" } satisfies MucThaoTac]
      : [
          { ten: "Đặt lại mật khẩu", icon: "chia-khoa", lam: () => datMo("mat-khau") } satisfies MucThaoTac,
          { ten: khoa ? "Mở khoá" : "Khoá tài khoản", icon: khoa ? "mo-khoa" : "lock", lam: () => datMo("khoa") } satisfies MucThaoTac,
          { ten: "Xoá tài khoản", icon: "trash", nguy: true, lam: () => datMo("xoa") } satisfies MucThaoTac,
        ]),
  ];

  const nhanTt = khoa ? <span className={NHAN_XAM}>Đã khoá</span> : tk.phaiDoiMatKhau ? <span className={NHAN_VANG}>Chờ đổi mật khẩu</span> : <span className={NHAN_XANH}>Hoạt động</span>;

  return (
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
            <span className="mt-1 block sm:hidden">{nhanTt}</span>
          </span>
        </span>
      </td>
      <td className={`${TD} ${COT_PHU} whitespace-nowrap`}>{nhanTt}</td>
      <td className={`${TD} ${COT_PHU} whitespace-nowrap text-ink-2 tabular-nums`}>{tk.dangNhapLuc ? ngayGio(tk.dangNhapLuc) : <span className="text-ink-3">Chưa đăng nhập</span>}</td>
      <td className={`${TD} ${COT_PHU} text-ink-2`}>
        <span className="block whitespace-nowrap tabular-nums">{ngayGio(tk.taoLuc)}</span>
        <span className="block text-xs text-ink-3">{tenNguoiLam(tk.taoBoi)}</span>
      </td>
      <td className={`${TD} text-right`}>
        <MenuThaoTac nhan={`Thao tác với tài khoản ${tk.hoTen}`} muc={muc} />
        {mo === "ten" ? <HopSuaTen tk={tk} dong={dong} /> : null}
        {mo === "mat-khau" ? <HopDatLaiMatKhau tk={tk} dong={dong} /> : null}
        {mo === "khoa" ? (
          <HopXacNhan tieuDe={khoa ? "Mở khoá tài khoản?" : "Khoá tài khoản?"} nut={khoa ? "Mở khoá" : "Khoá tài khoản"} nguy={!khoa} lam={() => khoaTaiKhoan(tk.id, !khoa)} dong={dong}>
            <p>
              <b className="font-semibold text-ink">{tk.hoTen}</b> ({tk.taiKhoan}) {khoa ? "đăng nhập lại được bằng mật khẩu cũ." : "bị đăng xuất khỏi mọi máy và không đăng nhập được cho tới khi mở khoá."}
            </p>
          </HopXacNhan>
        ) : null}
        {mo === "xoa" ? (
          <HopXacNhan tieuDe="Xoá tài khoản?" nut="Xoá tài khoản" nguy lam={() => xoaTaiKhoan(tk.id)} dong={dong}>
            <p>
              <b className="font-semibold text-ink">{tk.hoTen}</b> ({tk.taiKhoan}) không đăng nhập được nữa. Những việc họ đã làm vẫn còn trong nhật ký.
            </p>
            <p>Nếu chỉ tạm ngừng thì dùng Khoá tài khoản.</p>
          </HopXacNhan>
        ) : null}
      </td>
    </tr>
  );
}
