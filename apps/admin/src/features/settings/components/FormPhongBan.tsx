"use client";

import { useState } from "react";
import { luuPhongBan } from "@/features/settings/actions";
import { CongTac } from "@/features/records/components/TruongDuLieu";
import { NHAN, oDai, oNhap } from "@/features/records/o-sua";
import { DongThongBao, useHanhDong } from "@/components/common/ThongBao";
import { NHAN_XAM, NHAN_XANH, NUT_CHINH, THE } from "@/components/common/ui";

interface Smtp {
  may: string;
  cong: number;
  baoMat: "ssl" | "starttls";
  taiKhoan: string;
}

/**
 * Một phòng ban dạng thẻ thiết lập (đầu thẻ, lưới 2 cột, chân thẻ có nút Lưu như ERP):
 * thành viên (người được giao yêu cầu, phỏng vấn), email nhận thư báo, tài khoản gửi thư (SMTP).
 * Mật khẩu chỉ ghi, không hiện lại.
 */
export function FormPhongBan({
  id,
  ten,
  email,
  thanhVien,
  smtp,
  coMatKhau,
  coKhoa,
}: {
  id: string;
  ten: string;
  email: string;
  thanhVien: string[];
  smtp: Smtp | null;
  coMatKhau: boolean;
  coKhoa: boolean;
}) {
  const [v, datV] = useState({ ten, email, thanhVien: thanhVien.join("\n") });
  const [s, datS] = useState<Smtp | null>(smtp);
  const [mk, datMk] = useState("");
  const { dang, tb, chay } = useHanhDong();
  const soNguoi = v.thanhVien.split("\n").filter((x) => x.trim()).length;
  const o = oNhap(false);
  return (
    <section className={`overflow-hidden ${THE}`}>
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-ink">{v.ten || "Phòng ban chưa đặt tên"}</h3>
          <p className="mt-0.5 text-xs text-ink-2">{v.email ? `Thư báo gửi tới ${v.email}` : "Chưa có email nhận thư báo"}</p>
        </div>
        <span className={NHAN_XAM}>{soNguoi} thành viên</span>
        {s ? <span className={NHAN_XANH}>SMTP riêng</span> : null}
      </header>
      <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`pb-ten-${id}`} className={NHAN}>
            Tên phòng ban
          </label>
          <input id={`pb-ten-${id}`} className={o} value={v.ten} onChange={(e) => datV({ ...v, ten: e.target.value })} />
        </div>
        <div>
          <label htmlFor={`pb-email-${id}`} className={NHAN}>
            Email nhận thư báo khi có khách
          </label>
          <input id={`pb-email-${id}`} type="email" className={o} value={v.email} onChange={(e) => datV({ ...v, email: e.target.value })} placeholder="tuvan@ten-mien.vn" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`pb-tv-${id}`} className={NHAN}>
            Thành viên <span className="font-normal text-ink-3">(mỗi dòng một người)</span>
          </label>
          <textarea id={`pb-tv-${id}`} rows={3} className={oDai(false)} value={v.thanhVien} onChange={(e) => datV({ ...v, thanhVien: e.target.value })} placeholder={"Nguyễn Văn An\nTrần Thị Bình"} />
          <p className="mt-1 text-xs text-ink-2">Thành viên của mọi phòng là danh sách người được giao yêu cầu tư vấn và người phỏng vấn ứng viên.</p>
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <CongTac bat={!!s} doi={(b) => datS(b ? { may: "", cong: 465, baoMat: "ssl", taiKhoan: "" } : null)} nhan="Gửi thư bằng tài khoản riêng của phòng này (SMTP)" />
          <span className="text-sm text-ink">Gửi thư bằng tài khoản riêng của phòng này (SMTP)</span>
        </div>
        {s ? (
          <div className="grid gap-x-4 gap-y-3 rounded-lg border border-line bg-soft/50 p-4 sm:col-span-2 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label htmlFor={`pb-may-${id}`} className={NHAN}>
                Máy chủ SMTP
              </label>
              <input id={`pb-may-${id}`} className={o} value={s.may} onChange={(e) => datS({ ...s, may: e.target.value })} placeholder="smtp.gmail.com" />
            </div>
            <div>
              <label htmlFor={`pb-cong-${id}`} className={NHAN}>
                Cổng
              </label>
              <input id={`pb-cong-${id}`} type="number" className={`${o} tabular-nums`} value={s.cong} onChange={(e) => datS({ ...s, cong: Number(e.target.value) })} onWheel={(e) => e.currentTarget.blur()} />
            </div>
            <div>
              <label htmlFor={`pb-bm-${id}`} className={NHAN}>
                Bảo mật
              </label>
              <select id={`pb-bm-${id}`} className={o} value={s.baoMat} onChange={(e) => datS({ ...s, baoMat: e.target.value === "starttls" ? "starttls" : "ssl" })}>
                <option value="ssl">SSL (465)</option>
                <option value="starttls">STARTTLS (587)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`pb-tk-${id}`} className={NHAN}>
                Tài khoản
              </label>
              <input id={`pb-tk-${id}`} className={o} autoComplete="off" value={s.taiKhoan} onChange={(e) => datS({ ...s, taiKhoan: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`pb-mk-${id}`} className={NHAN}>
                Mật khẩu ứng dụng {coMatKhau ? <span className="font-normal text-ok">(đã lưu, để trống là giữ)</span> : null}
              </label>
              <input id={`pb-mk-${id}`} type="password" autoComplete="new-password" className={o} value={mk} onChange={(e) => datMk(e.target.value)} disabled={!coKhoa} placeholder={coKhoa ? "" : "Máy chủ chưa khai SMTP_KHOA"} />
            </div>
            <p className="text-xs text-ink-2 sm:col-span-4">Mật khẩu mã hoá trước khi lưu, không bao giờ hiện lại. Hệ thống chưa có chức năng gửi thư nên chưa dùng tài khoản này để gửi.</p>
          </div>
        ) : null}
      </div>
      <footer className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-3">
        <DongThongBao tb={tb} />
        <button
          type="button"
          className={`${NUT_CHINH} ml-auto`}
          disabled={dang}
          onClick={() =>
            chay(
              () => luuPhongBan({ id, ten: v.ten, email: v.email, thanhVien: v.thanhVien.split("\n"), smtp: s, matKhauMoi: mk }),
              () => datMk(""),
            )
          }
        >
          {dang ? "Đang lưu..." : "Lưu phòng ban"}
        </button>
      </footer>
    </section>
  );
}
