import Image from "next/image";
import { Khoi } from "@/components/ui/Khoi";
import { LuoiThe, type NoiDungThe } from "@/components/ui/TheThongTin";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { chu, chuNoi } from "@/lib/chu";

/**
 * Phúc lợi, dùng ở trang Tuyển dụng và trang chi tiết. Nội dung mẫu, chờ chính sách thật của công ty.
 * Hàm (không phải hằng) để `chu()` chạy lúc dựng, khi đã có bảng chữ.
 */
export function layPhucLoi(): NoiDungThe[] {
  return [
    {
      bieuTuong: "tenlua",
      tieuDe: chu("Sản phẩm có người dùng thật"),
      moTa: chu("Việc bạn làm chạy ở bệnh viện, ngân hàng, cửa hàng và bộ phận một cửa, không nằm trong ngăn kéo."),
    },
    { bieuTuong: "vi", tieuDe: chu("Thu nhập rõ ràng"), moTa: chu("Lương theo năng lực, thưởng theo dự án, xét tăng lương hai lần mỗi năm.") },
    { bieuTuong: "sach", tieuDe: chu("Học liên tục"), moTa: chu("Ngân sách khoá học và hội thảo hằng năm, buổi chia sẻ kỹ thuật mỗi tuần.") },
    {
      bieuTuong: "tim",
      tieuDe: chu("Linh hoạt và khoẻ mạnh"),
      moTa: chu("Giờ làm linh hoạt, làm từ xa khi cần, bảo hiểm đầy đủ và khám sức khoẻ hằng năm."),
    },
  ];
}

/** "Vì sao chọn Kiosk AI": ảnh và bốn phúc lợi. */
export function KhoiViSao() {
  return (
    <Khoi>
      <TieuDeKhoi
        tieuDe={chuNoi("Vì sao chọn **Kiosk AI**")}
        moTa={chu("Đội nhỏ, việc thật, người dùng thật. Bạn thấy rõ phần mình làm đi đến đâu.")}
      />
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1.05fr)_minmax(0,2fr)] sm:gap-4.5">
        <figure className="relative h-52 overflow-hidden rounded-3xl bg-line sm:h-auto">
          <Image
            src="/images/nhom.webp"
            alt={chu("Nhóm nhân viên cùng xem phần mềm trên máy tính")}
            fill
            sizes="(min-width: 40rem) 30vw, 100vw"
            className="object-cover object-[50%_25%]"
          />
          <figcaption className="absolute bottom-3.5 left-3.5 rounded-full bg-white/90 px-2.5 py-0.75 text-xs text-txt">{chu("Ảnh minh hoạ")}</figcaption>
        </figure>
        <LuoiThe nhan={chu("Phúc lợi")} ds={layPhucLoi()} className="sm:grid-cols-2" />
      </div>
    </Khoi>
  );
}
