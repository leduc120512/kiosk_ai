import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { CtaNoi } from "@/components/layout/CtaNoi";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { AosKhoiTao } from "@/components/motion/AosKhoiTao";
import { CuonMuot } from "@/components/motion/CuonMuot";
import { JsonLd } from "@/components/seo/JsonLd";
import { ThongBao } from "@/components/ui/ThongBao";
import { HopDangNhap } from "@/features/dang-nhap/HopDangNhap";
import { HopLienHe } from "@/features/lien-he/HopLienHe";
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
      {/* Header, toast, hộp thoại nằm NGOÀI CuonMuot: bên trong bị transform nên position fixed không chạy. */}
      <Header />
      <CuonMuot>
        {/* Chừa chỗ cho header cố định (h-16, md:h-19). */}
        <main id="noi-dung" className="pt-16 md:pt-19">
          {children}
        </main>
        <Footer />
      </CuonMuot>
      <ThongBao />
      <HopDangNhap />
      <HopLienHe />
      <CtaNoi />
      <AosKhoiTao />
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
