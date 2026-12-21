import type { Metadata } from "next";
import { DaiBuoc } from "@/components/ui/DaiBuoc";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { HopUngTuyen } from "@/features/careers/HopUngTuyen";
import { KhoiViSao } from "@/features/careers/KhoiViSao";
import { NutUngTuyen } from "@/features/careers/NutUngTuyen";
import { TimViec } from "@/features/careers/TimViec";
import { chu, chuNoi } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { taoMetadata } from "@/lib/seo";

/**
 * ISR 10 phút (LAM_MOI.TUYEN_DUNG): trang dựng sẵn nên bấm menu là sang ngay, vị trí quá hạn nộp tự ẩn trong vòng 10 phút.
 * Ô lọc trên link (?q=, ?nganh=, ?kinhNghiem=, ?luong=, ?trang=) đọc ở trình duyệt, trong TimViec.
 */
export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  await napChung();
  return taoMetadata({
    tieuDe: chu("Tuyển dụng kỹ sư AI, lập trình, tư vấn giải pháp"),
    moTa: chu(
      "Các vị trí đang tuyển tại Kiosk AI: kỹ sư AI, backend, frontend, triển khai, tư vấn giải pháp. Cùng làm AI cho công việc thật của doanh nghiệp.",
    ),
    duongDan: "/tuyen-dung",
  });
}

/** Các bước tuyển dụng. Hàm (không phải hằng) để `chu()` chạy lúc dựng. */
const layBuoc = () => [
  { tieuDe: chu("Gửi hồ sơ"), moTa: chu("Điền form hoặc gửi CV, chúng tôi phản hồi trong 5 ngày làm việc.") },
  { tieuDe: chu("Trao đổi 30 phút"), moTa: chu("Nói chuyện với trưởng nhóm về kinh nghiệm và mong muốn của bạn.") },
  { tieuDe: chu("Bài thực hành ngắn"), moTa: chu("Một bài gần với việc thật, làm trong 2 đến 3 giờ, làm tại nhà.") },
  { tieuDe: chu("Gặp đội và nhận thư mời"), moTa: chu("Gặp những người sẽ làm cùng, trao đổi thu nhập và ngày bắt đầu.") },
];

export default async function TuyenDung() {
  await napChung();
  const ds = await duLieu.layViTriTuyenDung();
  return (
    <>
      <section className={`${LOP_BANNER} min-h-72 sm:min-h-128`}>
        <NoiDungBanner
          anh="/images/banner-tuyen-dung.webp"
          moTaAnh={chu("Văn phòng mở với cửa kính lớn, vài người đang làm việc tại bàn")}
          lopAnh="object-[45%_60%] sm:object-[50%_55%]"
          duongDan={[{ nhan: chu("Tuyển dụng"), duongDan: "/tuyen-dung" }]}
          tieuDe={chuNoi("Cùng xây AI cho **công việc thật**", undefined, "whitespace-nowrap text-brand-vien")}
          lopTieuDe="text-[2rem] sm:text-5xl"
          moTa={chu(
            "Sản phẩm bạn làm ở Kiosk AI sẽ chạy trên phần mềm của bệnh viện, ngân hàng, cửa hàng và cơ quan nhà nước. Hồ sơ gửi về được phản hồi trong 5 ngày làm việc.",
          )}
        />
      </section>
      <TimViec ds={ds} />

      <KhoiViSao />

      <Khoi>
        <TieuDeKhoi
          tieuDe={chuNoi("Quy trình **tuyển dụng**")}
          moTa={chu("Bốn bước, thường xong trong khoảng hai tuần.")}
        />
        <DaiBuoc nhan={chu("Các bước tuyển dụng")} ds={layBuoc()} />
        <div className="mt-12 sm:mt-20">
          <KhoiKeuGoi
            anh="/images/demo/trao-doi.webp"
            tieuDe={chu("Chưa thấy vị trí phù hợp?")}
            moTa={chu("Gửi hồ sơ cho chúng tôi. Khi có vị trí hợp với bạn, chúng tôi sẽ liên hệ trước.")}
          >
            <NutUngTuyen kieu="trang">{chu("Gửi hồ sơ")}</NutUngTuyen>
            <NutLienKet href="/ve-chung-toi" kieu="vien-toi">
              {chu("Tìm hiểu Kiosk AI")}
            </NutLienKet>
          </KhoiKeuGoi>
        </div>
      </Khoi>
      <HopUngTuyen ds={ds.map(({ id, ten }) => ({ id, ten }))} />
    </>
  );
}
