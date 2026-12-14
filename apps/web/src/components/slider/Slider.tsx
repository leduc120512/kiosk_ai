"use client";

import type { ReactNode } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { useLaGiaoDienWeb } from "@/hooks/useLaGiaoDienWeb";
import { cn } from "@/lib/cn";

interface SliderProps<T> {
  ds: T[];
  layKhoa: (muc: T) => string;
  veMuc: (muc: T) => ReactNode;
  /** Nhãn cho trình đọc màn hình. */
  nhan: string;
  /** Số thẻ mỗi khung ở giao diện web. */
  soTheWeb?: number;
  /** Bề rộng mỗi thẻ ở giao diện mobile (class Tailwind). */
  rongTheMobile?: string;
  className?: string;
}

/**
 * Slider dùng chung:
 *  - GIAO DIỆN MOBILE (< md): dải flex + scroll-snap, vuốt bằng tay, không tải logic Swiper.
 *  - GIAO DIỆN WEB (>= md): Swiper có nút, chấm trang, phím mũi tên.
 * Hai bản cùng nội dung nên SEO không bị trùng (chỉ render một bản tại một thời điểm).
 */
export function Slider<T>({
  ds,
  layKhoa,
  veMuc,
  nhan,
  soTheWeb = 3,
  rongTheMobile = "w-[85%] xsm:w-[70%]",
  className,
}: SliderProps<T>) {
  const laWeb = useLaGiaoDienWeb();

  if (!laWeb) {
    return (
      <div className={cn("dai-vuot", className)} role="region" aria-label={nhan} tabIndex={0}>
        {ds.map((muc) => (
          <div key={layKhoa(muc)} className={rongTheMobile}>
            {veMuc(muc)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <Swiper
      className={className}
      modules={[Navigation, Pagination, Keyboard, A11y]}
      slidesPerView={soTheWeb}
      spaceBetween={24}
      navigation
      pagination={{ clickable: true }}
      keyboard={{ enabled: true }}
      a11y={{ containerMessage: nhan }}
    >
      {ds.map((muc) => (
        <SwiperSlide key={layKhoa(muc)}>{veMuc(muc)}</SwiperSlide>
      ))}
    </Swiper>
  );
}
