import type { KhoiChinhSach } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";
import { ChuChinhSach } from "../ChuChinhSach";
import { HinhHaiLop, OHinhDam } from "../HinhHaiLop";
import { KhoiBang } from "./KhoiBang";
import { KhoiDotThanhToan, KhoiHoiDap, KhoiMocThoiGian, KhoiThoiHan } from "./KhoiHinhVe";
import { KhoiTaiKhoan } from "./KhoiTaiKhoan";
import { KhoiCacBuoc, KhoiKenhHoTro, KhoiLuoiThe, KhoiOSo, KhoiSoSanh, KhoiTrangThai } from "./KhoiThe";

/** Vẽ một khối nội dung của trang chính sách theo `kieu`. Khối đơn giản viết tại đây, khối có dải vuốt hay hình ở tệp riêng. */
export function KhoiNoiDung({ b }: { b: KhoiChinhSach }) {
  switch (b.kieu) {
    case "doan":
      return (
        <p className="max-w-[58rem] text-pretty">
          <ChuChinhSach chu={b.chu} />
        </p>
      );
    case "luu-y":
      return (
        <p className="flex gap-3.5 rounded-2xl bg-soft p-4.5 text-ink sm:px-5">
          <HinhHaiLop khoa="canhbao" className="size-7 text-brand" />
          <span className="text-pretty">
            <ChuChinhSach chu={b.chu} />
          </span>
        </p>
      );
    case "khong-duoc":
      return (
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {b.ds.map((m) => (
            <li key={m} className="flex gap-3 border-t border-line py-3.5 first:border-0 sm:py-4 sm:nth-2:border-0">
              <HinhHaiLop khoa="camlai" className="-mt-px size-7 text-loi" />
              <span className="text-pretty">
                <ChuChinhSach chu={m} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "so-lon":
      return (
        <div className="grid items-center gap-5 rounded-3xl bg-brand-nhat p-5.5 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-9 sm:p-8">
          <div className="sm:border-r sm:border-brand-vien sm:pr-9">
            <p className="text-[2.75rem] leading-none font-semibold tracking-tight text-brand sm:text-6xl">{b.so}</p>
            <p className="mt-2 text-sm text-txt sm:max-w-[12rem]">{b.nhan}</p>
          </div>
          <p className="text-pretty">
            <ChuChinhSach chu={b.chu} />
          </p>
        </div>
      );
    case "nguoi-phu-trach":
      return (
        <div className="flex flex-col gap-4 rounded-2xl border border-line p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
          <OHinhDam khoa="motnguoi" className="size-14" lopHinh="size-7" />
          <div className="flex-1">
            <h3 className="text-lg leading-snug text-ink">
              <ChuChinhSach chu={b.ten} />
            </h3>
            <p className="mt-0.5 sm:text-base">
              <ChuChinhSach chu={b.chucDanh} />
            </p>
          </div>
          {b.lienHe.length > 0 ? (
            <ul className="grid gap-2 sm:max-w-[20rem] sm:text-base">
              {b.lienHe.map((m) => (
                <li key={m.hinh} className="flex gap-2.5">
                  <HinhHaiLop khoa={m.hinh} className="size-6 text-brand" />
                  <span>
                    <ChuChinhSach chu={m.chu} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      );
    case "gio-lam-viec":
      return (
        <dl className="grid gap-3 rounded-2xl bg-soft p-4.5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-9 sm:p-5.5">
          <div className="flex items-center gap-2.5 font-medium text-ink">
            <HinhHaiLop khoa="dongho" className="size-7 text-brand" />
            {chu("Giờ làm việc")}
          </div>
          {b.ds.map((m) => (
            <div key={m.ngay}>
              <dt className="text-sm text-mute">{m.ngay}</dt>
              <dd className="font-medium text-ink sm:text-base">{m.gio}</dd>
            </div>
          ))}
        </dl>
      );
    case "bang":
      return <KhoiBang b={b} />;
    case "cac-buoc":
      return <KhoiCacBuoc b={b} />;
    case "luoi-the":
      return <KhoiLuoiThe b={b} />;
    case "so-sanh":
      return <KhoiSoSanh b={b} />;
    case "o-so":
      return <KhoiOSo b={b} />;
    case "trang-thai":
      return <KhoiTrangThai b={b} />;
    case "kenh-ho-tro":
      return <KhoiKenhHoTro b={b} />;
    case "moc-thoi-gian":
      return <KhoiMocThoiGian b={b} />;
    case "thoi-han":
      return <KhoiThoiHan b={b} />;
    case "dot-thanh-toan":
      return <KhoiDotThanhToan b={b} />;
    case "hoi-dap":
      return <KhoiHoiDap b={b} />;
    case "tai-khoan":
      return <KhoiTaiKhoan b={b} />;
  }
}
