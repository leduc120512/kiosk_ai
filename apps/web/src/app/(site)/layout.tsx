import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { CacHopTaiSau } from "@/components/layout/CacHopTaiSau";
import { CtaNoi } from "@/components/layout/CtaNoi";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { CuonMuot } from "@/components/motion/CuonMuot";
import { HienKhiCuon } from "@/components/motion/HienKhiCuon";
import { JsonLd } from "@/components/seo/JsonLd";
import { ThongBao } from "@/components/ui/ThongBao";
import { URL_GOC } from "@/lib/seo";

/**
 * Layout các trang công khai (nhóm route "(site)", không hiện trên URL).
 * Sau này có khu quản trị thì tạo nhóm "(quan-tri)" với layout riêng, không ảnh hưởng nhóm này.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-90 focus:rounded-lg focus:bg-white focus:p-3">
        Bỏ qua menu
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
      <JsonLd
        duLieu={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: CAU_HINH_SITE.tenDayDu,
          url: URL_GOC,
          logo: `${URL_GOC}/images/logo.webp`,
        }}
      />
    </>
  );
}
