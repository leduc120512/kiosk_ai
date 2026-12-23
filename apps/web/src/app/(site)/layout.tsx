import { laySite } from "@kiosk-ai/shared/utils";
import { KhungSite } from "@/components/layout/KhungSite";
import { JsonLd } from "@/components/seo/JsonLd";
import { napChung } from "@/lib/du-lieu-chung";
import { urlGoc } from "@/lib/seo";

/**
 * Layout các trang công khai (nhóm route "(site)", không hiện trên URL).
 * Sau này có khu quản trị thì tạo nhóm "(quan-tri)" với layout riêng, không ảnh hưởng nhóm này.
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  await napChung();
  return (
    <>
      <KhungSite>{children}</KhungSite>
      <JsonLd
        duLieu={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: laySite().tenDayDu,
          url: urlGoc(),
          logo: `${urlGoc()}/images/logo-kiosk-ai.webp`,
        }}
      />
    </>
  );
}
