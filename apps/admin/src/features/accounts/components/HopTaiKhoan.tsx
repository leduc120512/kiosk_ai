"use client";

import { useState } from "react";
import type { TaiKhoan } from "@/lib/kieu";
import { DUONG_GOC } from "@/lib/duong-goc";
import { datLaiMatKhau, doiHoTen, taoTaiKhoan } from "@/features/accounts/actions";
import { NHAN, oNhap } from "@/features/records/o-sua";
import { ChanHop, HopThoai } from "@/components/common/HopThoai";
import { NutChep } from "@/components/common/NutChep";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { BieuTuong } from "@/components/layout/bieu-tuong";
import { NUT_CHINH, NUT_PHU } from "@/components/common/ui";
import { matKhauTam } from "./mat-khau-tam";

const NUT_O = "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-the px-3 text-sm font-medium text-ink transition hover:bg-soft";

/** Ô mật khẩu tạm: có sẵn mật khẩu ngẫu nhiên, đổi cái khác hoặc gõ tay được. Hiện rõ chữ vì người tạo phải gửi cho người dùng. */
function OMatKhauTam({ id, v, doi }: { id: string; v: string; doi: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className={NHAN}>
        Mật khẩu tạm
      </label>
      <div className="flex gap-2">
        <input id={id} className={`${oNhap(false)} font-mono`} value={v} onChange={(e) => doi(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} required minLength={10} maxLength={200} />
        <button type="button" className={NUT_O} onClick={() => doi(matKhauTam())}>
          <BieuTuong ten="lam-moi" />
          Tạo ngẫu nhiên
        </button>
      </div>
      <p className="mt-1.5 text-xs text-ink-3">Ít nhất 10 ký tự. Lần đăng nhập tới người dùng phải tự đổi mật khẩu mới.</p>
    </div>
  );
}

/** Màn cuối sau khi tạo, đặt lại: chép trọn thông tin gửi cho người dùng. Mật khẩu không xem lại được nên chỉ đóng bằng nút Xong. */
function GuiThongTin({ tieuDe, hoTen, taiKhoan, matKhau, dong }: { tieuDe: string; hoTen: string; taiKhoan: string; matKhau: string; dong: () => void }) {
  const diaChi = `${window.location.origin}${DUONG_GOC}`;
  const dongTin: [string, string][] = [
    ["Địa chỉ", diaChi],
    ["Tên đăng nhập", taiKhoan],
    ["Mật khẩu tạm", matKhau],
  ];
  return (
    <HopThoai tieuDe={tieuDe} mo={`Gửi riêng thông tin này cho ${hoTen}. Đóng hộp này là không xem lại được mật khẩu.`} dong={dong} khoaDong>
      <dl className="divide-y divide-line rounded-xl border border-line bg-soft/50 px-4">
        {dongTin.map(([ten, gt]) => (
          <div key={ten} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
            <dt className="shrink-0 text-ink-3">{ten}</dt>
            <dd className={`min-w-0 text-right font-medium break-all text-ink ${ten === "Mật khẩu tạm" ? "font-mono" : ""}`}>{gt}</dd>
          </div>
        ))}
      </dl>
      <ChanHop>
        <button type="button" className={NUT_PHU} onClick={dong}>
          Xong
        </button>
        <NutChep className={NUT_CHINH} ten="Sao chép tất cả" nhan="Sao chép địa chỉ, tên đăng nhập, mật khẩu" chu={dongTin.map(([ten, gt]) => `${ten}: ${gt}`).join("\n")} />
      </ChanHop>
    </HopThoai>
  );
}

export function HopThemTaiKhoan({ dong }: { dong: () => void }) {
  const [v, datV] = useState(() => ({ taiKhoan: "", hoTen: "", matKhau: matKhauTam() }));
  const [xong, datXong] = useState(false);
  const { dang, tb, chay } = useHanhDong();
  if (xong) return <GuiThongTin tieuDe="Đã thêm tài khoản" {...v} dong={dong} />;
  return (
    <HopThoai nganKeo tieuDe="Thêm tài khoản" mo="Tài khoản mới có toàn quyền quản trị website." dong={dong} khoaDong={dang} giuKhiBamNgoai>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          chay(() => taoTaiKhoan(v), () => datXong(true));
        }}
      >
        <div>
          <label htmlFor="tk-ten" className={NHAN}>
            Họ tên
          </label>
          <input id="tk-ten" className={oNhap(false)} value={v.hoTen} onChange={(e) => datV({ ...v, hoTen: e.target.value })} placeholder="Nguyễn Thị Lan" autoComplete="off" required maxLength={120} />
        </div>
        <div>
          <label htmlFor="tk-moi" className={NHAN}>
            Tên đăng nhập
          </label>
          <input
            id="tk-moi"
            className={oNhap(false)}
            value={v.taiKhoan}
            onChange={(e) => datV({ ...v, taiKhoan: e.target.value.toLowerCase() })}
            placeholder="lan.nguyen"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            minLength={3}
            maxLength={40}
            pattern="[a-z0-9._\-]{3,40}"
            title="3 tới 40 ký tự: chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang"
          />
          <p className="mt-1.5 text-xs text-ink-3">Chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang.</p>
        </div>
        <OMatKhauTam id="tk-mk" v={v.matKhau} doi={(matKhau) => datV({ ...v, matKhau })} />
        <DongThongBao tb={tb} />
        <ChanHop>
          <button type="button" className={NUT_PHU} disabled={dang} onClick={dong}>
            Huỷ
          </button>
          <button type="submit" className={NUT_CHINH} disabled={dang}>
            {dang ? "Đang thêm..." : "Thêm tài khoản"}
          </button>
        </ChanHop>
      </form>
    </HopThoai>
  );
}

export function HopDatLaiMatKhau({ tk, dong }: { tk: TaiKhoan; dong: () => void }) {
  const [mk, datMk] = useState(matKhauTam);
  const [xong, datXong] = useState(false);
  const { dang, tb, chay } = useHanhDong();
  if (xong) return <GuiThongTin tieuDe="Đã đặt lại mật khẩu" hoTen={tk.hoTen} taiKhoan={tk.taiKhoan} matKhau={mk} dong={dong} />;
  return (
    <HopThoai tieuDe="Đặt lại mật khẩu" mo={`${tk.hoTen} (${tk.taiKhoan}) sẽ bị đăng xuất khỏi mọi máy.`} dong={dong} khoaDong={dang} giuKhiBamNgoai>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          chay(() => datLaiMatKhau(tk.id, mk), () => datXong(true));
        }}
      >
        <OMatKhauTam id="tk-mk-lai" v={mk} doi={datMk} />
        <DongThongBao tb={tb} className="mt-3" />
        <ChanHop>
          <button type="button" className={NUT_PHU} disabled={dang} onClick={dong}>
            Huỷ
          </button>
          <button type="submit" className={NUT_CHINH} disabled={dang}>
            {dang ? "Đang đặt lại..." : "Đặt lại mật khẩu"}
          </button>
        </ChanHop>
      </form>
    </HopThoai>
  );
}

export function HopSuaTen({ tk, dong }: { tk: TaiKhoan; dong: () => void }) {
  const [ten, datTen] = useState(tk.hoTen);
  const { dang, tb, chay } = useHanhDong();
  return (
    <HopThoai tieuDe="Sửa họ tên" mo={`Tên đăng nhập ${tk.taiKhoan} giữ nguyên.`} dong={dong} khoaDong={dang} giuKhiBamNgoai>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          chay(() => doiHoTen(tk.id, ten), dong);
        }}
      >
        <label htmlFor="tk-doi-ten" className={NHAN}>
          Họ tên
        </label>
        <input id="tk-doi-ten" className={oNhap(false)} value={ten} onChange={(e) => datTen(e.target.value)} required maxLength={120} />
        <DongThongBao tb={tb} className="mt-3" />
        <ChanHop>
          <button type="button" className={NUT_PHU} disabled={dang} onClick={dong}>
            Huỷ
          </button>
          <button type="submit" className={NUT_CHINH} disabled={dang || ten.trim() === tk.hoTen}>
            {dang ? "Đang lưu..." : "Lưu"}
          </button>
        </ChanHop>
      </form>
    </HopThoai>
  );
}
