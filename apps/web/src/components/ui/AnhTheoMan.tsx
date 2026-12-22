import Image, { getImageProps } from "next/image";

interface AnhTheoManProps {
  /** Ảnh web (từ 640px), .webp trong public/images. Trống thì không vẽ ảnh. */
  anh: string;
  /** Ảnh riêng cho mobile (dưới 640px). Thiếu thì mobile dùng `anh` (cắt giữa ảnh). */
  anhMobile?: string;
  alt: string;
  /** `sizes` của ảnh web, vd "100vw", "60vw". Mobile luôn là 100vw. */
  sizesWeb: string;
  /** Ảnh lớn nhất màn đầu (banner): tải sớm, ưu tiên cao. */
  uuTien?: boolean;
  className?: string;
}

/**
 * Ảnh nền phủ khung (fill) có thể khác nhau giữa web và mobile ("art direction" trong tài liệu next/image, getImageProps):
 * có `anhMobile` thì dùng <picture>, từ 640px tải ảnh web, dưới 640px tải ảnh mobile, trình duyệt chỉ tải một ảnh.
 * Đặt trong khung có position (relative, absolute...). Kích thước nên làm cho từng chỗ: docs/ANH.md.
 * Lưu ý: đang Ctrl + zoom rất to trên máy tính (data-phong, trang còn dưới 640px) thì bố cục vẫn desktop nhưng ảnh là ảnh mobile.
 */
export function AnhTheoMan({ anh, anhMobile, alt, sizesWeb, uuTien = false, className }: AnhTheoManProps) {
  // Quản trị xoá ảnh: khung chỉ còn nền tối.
  if (!anh) return null;
  if (!anhMobile) {
    return <Image src={anh} alt={alt} fill preload={uuTien} sizes={`(min-width: 40rem) ${sizesWeb}, 100vw`} className={className} />;
  }
  const chung = { alt, fill: true, loading: uuTien ? "eager" : "lazy", fetchPriority: uuTien ? "high" : "auto" } as const;
  const web = getImageProps({ ...chung, src: anh, sizes: sizesWeb }).props;
  const { srcSet: srcSetMobile, ...mobile } = getImageProps({ ...chung, src: anhMobile, sizes: "100vw" }).props;
  return (
    <picture>
      <source media="(min-width: 40rem)" srcSet={web.srcSet} sizes={web.sizes} />
      <img {...mobile} srcSet={srcSetMobile} alt={alt} className={className} />
    </picture>
  );
}
