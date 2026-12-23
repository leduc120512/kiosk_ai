import type { ReactNode } from "react";
import { CuonMuot } from "@/components/motion/CuonMuot";
import { HienKhiCuon } from "@/components/motion/HienKhiCuon";
import { ThongBao } from "@/components/ui/ThongBao";
import { chu } from "@/lib/chu";
import { CacHopTaiSau } from "./CacHopTaiSau";
import { CtaNoi } from "./CtaNoi";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Khung chung của mọi trang công khai (header, chân trang, nút nổi). Dùng ở layout "(site)" và trang 404. Gọi SAU `await napChung()`. */
export function KhungSite({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-90 focus:rounded-lg focus:bg-white focus:p-3">
        {chu("Bỏ qua menu")}
      </a>
      <Header />
      {/* Chừa chỗ cho header cố định (--cao-header trong globals.css). */}
      <main id="noi-dung" className="pt-(--cao-header)">
        {children}
      </main>
      <Footer />
      <ThongBao />
      {/* Hộp đăng nhập, popup liên hệ: chỉ tải khi có người mở. */}
      <CacHopTaiSau />
      <CtaNoi />
      <CuonMuot />
      <HienKhiCuon />
    </>
  );
}
