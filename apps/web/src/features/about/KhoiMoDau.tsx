import Image from "next/image";
import type { CSSProperties } from "react";
import { laySite } from "@kiosk-ai/shared/utils";
import { KhiHien } from "@/components/motion/KhiHien";
import { ChuDoLen } from "@/components/motion/TheDoChu";
import { BongChat } from "@/components/ui/BongChat";
import { NutVideo } from "@/features/video/NutVideo";
import { OPhat } from "@/features/video/OPhat";
import { chu, chuNoi } from "@/lib/chu";
import { cn } from "@/lib/cn";

const O_CHU = "relative isolate grid content-between gap-4 overflow-hidden rounded-3xl p-5 text-white sm:p-7";
const NHAN_O = "justify-self-start rounded-full bg-white/15 px-2.5 py-0.5 font-tieu-de text-[0.8125rem] font-semibold text-white backdrop-blur-sm";
const CHU_O = "text-lg leading-snug font-medium tracking-tight sm:text-xl";

const CHO_PHAT = "gioi-thieu";

/** Chữ hai hộp. `them` là câu đổ lên khi rê chuột (mobile hiện sẵn); giữ ngắn, tối đa hai dòng, để hộp không phải giãn. */
const laySuMenh = () => ({
  nhan: chu("Sứ mệnh"),
  chu: chu("Giúp mỗi người dùng phần mềm tự làm được việc của mình, không phải chờ ai hướng dẫn."),
  them: chu("Trợ lý trả lời ngay trong phần mềm, trên website và ở quầy, không cần gọi hỗ trợ."),
});
const layTamNhin = () => ({
  nhan: chu("Tầm nhìn"),
  chu: chu("Trở thành đơn vị tích hợp AI mà doanh nghiệp và cơ quan Việt Nam yên tâm giao hệ thống cốt lõi."),
  them: chu("Dữ liệu đặt tại Việt Nam, đo hiệu quả bằng việc thật, đi cùng đến khi chạy ổn định."),
});

interface OAnhNenProps {
  anh: string;
  /** Màu hộp, hiện trong lúc ảnh chưa tải. */
  lopNen: string;
  /** Dải màu phủ lên ảnh, đậm dần xuống dưới (chỗ có chữ) để chữ trắng dễ đọc. */
  lopPhu: string;
  noiDung: { nhan: string; chu: string; them: string };
}

/** Hộp chữ có ảnh làm nền. Rê chuột (máy có chuột): ảnh phóng nhẹ, câu `them` đổ lên đẩy câu chính lên theo (ChuDoLen). */
function OAnhNen({ anh, lopNen, lopPhu, noiDung }: OAnhNenProps) {
  return (
    <div className={cn(O_CHU, "group/the", lopNen)}>
      <Image
        src={anh}
        alt=""
        fill
        sizes="(min-width: 40rem) 28vw, 100vw"
        className="-z-20 object-cover transition-transform duration-700 ease-out group-hover/the:scale-105 motion-reduce:transition-none"
      />
      <div aria-hidden="true" className={cn("absolute inset-0 -z-10 bg-linear-to-t", lopPhu)} />
      <h2 className={NHAN_O}>{noiDung.nhan}</h2>
      <div className="grid gap-2.5">
        <p className={CHU_O}>{noiDung.chu}</p>
        <ChuDoLen>
          <p className="text-sm leading-relaxed text-white/85 sm:text-[0.9375rem]">{noiDung.them}</p>
        </ChuDoLen>
      </div>
    </div>
  );
}

/** Nối liền phần đầu trang (cùng nền xám), nên không tính vào lượt xen kẽ. Lưới ảnh, sứ mệnh, tầm nhìn, ví dụ chat. Desktop: 3 cột, ảnh và khung chat cao hai hàng; mobile: xếp dọc.
 * Video giới thiệu: web phủ cả khối này (cột ảnh hẹp quá), mobile phát ngay trong khung ảnh. */
export function KhoiMoDau() {
  const video = laySite().videoGioiThieu;
  return (
    <section className="sm:bg-soft sm:pb-20">
      <div className="khung">
        <div className="relative grid gap-3 rounded-3xl sm:min-h-128 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] sm:grid-rows-2 sm:gap-4.5">
          <figure className="relative h-56 overflow-hidden rounded-3xl bg-line sm:row-span-2 sm:h-auto">
            <Image
              src="/images/nhom.webp"
              alt={chu("Ba người cùng xem màn hình máy tính xách tay và tài liệu trên bàn làm việc")}
              fill
              sizes="(min-width: 40rem) 30vw, 100vw"
              className="object-cover object-[50%_25%]"
            />
            <figcaption className="absolute bottom-3.5 left-3.5 rounded-full bg-white/90 px-2.5 py-0.75 text-xs text-txt">{chu("Ảnh minh hoạ")}</figcaption>
            {video ? (
              <>
                <NutVideo video={video} tai={CHO_PHAT} kieu="phu" />
                <OPhat ten={CHO_PHAT} className="sm:hidden" />
              </>
            ) : null}
          </figure>
          <OAnhNen anh="/images/demo/huan-luyen.webp" lopNen="bg-ink" lopPhu="from-ink from-25% via-ink/80 to-ink/60" noiDung={laySuMenh()} />
          <KhiHien
            nhan={chu("Ví dụ trợ lý trả lời trong phần mềm và khoanh nút cần bấm")}
            className="order-last grid content-center gap-3 rounded-3xl border border-line bg-white p-5 sm:order-none sm:row-span-2 sm:p-7"
          >
            <BongChat cuaToi>{chu("Nút tạo phiếu xuất ở đâu vậy?")}</BongChat>
            <div
              className="hien-lan my-1 flex max-w-full flex-wrap justify-center gap-1.5 justify-self-center rounded-xl border border-line bg-white p-1.5 text-[0.8125rem] whitespace-nowrap"
              style={{ "--tt": 1 } as CSSProperties}
            >
              <span className="rounded-lg border border-line px-2.5 py-1.5">{chu("Sắp hết hàng")}</span>
              <span className="rounded-lg border border-line px-2.5 py-1.5">{chu("Xuất Excel")}</span>
              <span className="khoanh-vang rounded-lg bg-brand px-2.5 py-1.5 font-medium text-white">{chu("Tạo phiếu")}</span>
            </div>
            <BongChat tt={2}>
              {chuNoi("Bạn vào Kho hàng, chọn tab Phiếu xuất, rồi bấm {nut} ở góc phải. Mình đã khoanh vàng cho bạn.", {
                nut: <b>{chu("Tạo phiếu")}</b>,
              })}
            </BongChat>
            <p className="mt-2 text-center text-[0.8125rem] text-mute">{chu("Những câu hỏi nhỏ như thế này là lý do Kiosk AI ra đời.")}</p>
          </KhiHien>
          <OAnhNen anh="/images/vanphong.webp" lopNen="bg-brand" lopPhu="from-brand from-25% via-brand/80 to-brand/65" noiDung={layTamNhin()} />
          <OPhat ten={CHO_PHAT} coThanh className="max-sm:hidden" />
        </div>
      </div>
    </section>
  );
}
