import Link from "@/components/common/Link";
import { Suspense } from "react";
import { AnhChu } from "@/components/common/AnhChu";
import type { NguoiDangNhap } from "@/features/auth/queries";
import type { SoDem } from "@/features/dashboard/queries";
import { ngayGio } from "@/lib/dinh-dang";
import { NutDangXuat } from "@/features/auth/components/NutDangXuat";
import { IconThanhBen } from "./icon-thanh-ben";
import { NavQuanLy } from "./NavQuanLy";
import logoToi from "@/assets/logo-kiosk-ai-nen-toi.webp";
import logoSang from "@/assets/logo-kiosk-ai.webp";

interface Props {
  so: SoDem | null;
  tenMien: string;
  urlWeb: string;
  xuatBanCuoi: Date | null;
  /** Người đang đăng nhập (null khi backend không trả lời). */
  nguoi: NguoiDangNhap | null;
  /** Đang chờ số liệu: hiện đủ mục, chưa báo mất kết nối. */
  dangTai?: boolean;
}

/** Cột "Quản lý website" bên trái: logo (bấm về Bảng tin), ô tìm, các nhóm mục, chân cột mở website và người đang đăng nhập. */
export function CotQuanLy({ so, tenMien, urlWeb, xuatBanCuoi, nguoi, dangTai = false }: Props) {
  const phu = so ? tenMien : dangTai ? "Đang tải" : "Chưa kết nối dữ liệu";
  return (
    <aside id="cot-quan-ly" data-cot-quan-ly className="flex w-64 shrink-0 flex-col border-r border-line bg-the max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:w-72 max-lg:max-w-[85vw] max-lg:shadow-the-noi">
      {/* Logo nằm trong app quản trị (src/assets), không gọi ảnh của web khách: hai app dựng xong lệch giờ nhau thì ảnh bị 404. Tệp logo nền sáng có sẵn lề trắng quanh hình, tệp nền tối thì không, nên cỡ khác nhau. */}
      <Link href="/" className="mx-3 mt-3 mb-2 flex h-14 items-center rounded-xl">
        <img src={logoSang.src} alt="Kiosk AI, về Bảng tin" className="h-14 w-auto dark:hidden" />
        <img src={logoToi.src} alt="Kiosk AI, về Bảng tin" className="ml-2.5 hidden h-11 w-auto dark:block" />
      </Link>
      <Suspense fallback={<div className="flex-1" />}>
        <NavQuanLy so={so} />
      </Suspense>
      <div className="border-t border-line p-3">
        <a href={urlWeb} target="_blank" rel="noopener" aria-label={`Mở website ${phu} (tab mới)`} title={xuatBanCuoi ? `Xuất bản lần cuối ${ngayGio(xuatBanCuoi)}` : "Chưa xuất bản lần nào"} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-soft">
          <IconThanhBen ten="mo-web" className="mx-1.5 h-5 w-5 shrink-0 text-ink-3" />
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-ink">Mở website</span>
            <span className="flex items-center gap-1.5 text-xs text-ink-3">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${so ? "bg-ok-cham" : dangTai ? "bg-line" : "bg-loi"}`} />
              <span className="truncate">{phu}</span>
            </span>
          </span>
        </a>
        <div className="flex items-center gap-2.5 rounded-xl px-3 py-2">
          {nguoi ? <AnhChu ten={nguoi.ten} nho /> : <span className={`h-7 w-7 shrink-0 rounded-full bg-line ${dangTai ? "animate-pulse motion-reduce:animate-none" : ""}`} />}
          <span className="min-w-0 flex-1">
            {nguoi ? (
              <>
                <span className="block truncate text-sm font-medium text-ink" title={nguoi.ten}>
                  {nguoi.ten}
                </span>
                <span className="block truncate text-xs text-ink-3">{nguoi.taiKhoan}</span>
              </>
            ) : (
              // Giữ đúng hai dòng chữ như lúc có tên: đang tải hay mất kết nối thì chân cột vẫn cao như cũ.
              <>
                <span className="block h-5 text-sm text-ink-3">{dangTai ? "Đang tải" : "Chưa rõ tài khoản"}</span>
                <span className="block h-4" />
              </>
            )}
            <span className="mt-0.5 flex items-center gap-3 text-xs">
              <Link href="/doi-mat-khau" className="text-ink-3 transition hover:text-ink">
                Đổi mật khẩu
              </Link>
              <NutDangXuat />
            </span>
          </span>
        </div>
      </div>
    </aside>
  );
}
