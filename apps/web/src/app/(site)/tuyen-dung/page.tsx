import { DaiBuoc } from "@/components/ui/DaiBuoc";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { HopUngTuyen } from "@/features/tuyen-dung/HopUngTuyen";
import { KhoiViSao } from "@/features/tuyen-dung/KhoiViSao";
import { NutUngTuyen } from "@/features/tuyen-dung/NutUngTuyen";
import { TimViec } from "@/features/tuyen-dung/TimViec";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/**
 * ISR 10 phút (LAM_MOI.TUYEN_DUNG): trang dựng sẵn nên bấm menu là sang ngay, vị trí quá hạn nộp tự ẩn trong vòng 10 phút.
 * Ô lọc trên link (?q=, ?nganh=, ?kinhNghiem=, ?luong=, ?trang=) đọc ở trình duyệt, trong TimViec.
 */
export const revalidate = 600;

export const metadata = taoMetadata({
  tieuDe: "Tuyển dụng kỹ sư AI, lập trình, tư vấn giải pháp",
  moTa: "Các vị trí đang tuyển tại Kiosk AI: kỹ sư AI, backend, frontend, triển khai, tư vấn giải pháp. Cùng làm AI cho công việc thật của doanh nghiệp.",
  duongDan: "/tuyen-dung",
});

const BUOC = [
  { tieuDe: "Gửi hồ sơ", moTa: "Điền form hoặc gửi CV, chúng tôi phản hồi trong 5 ngày làm việc." },
  { tieuDe: "Trao đổi 30 phút", moTa: "Nói chuyện với trưởng nhóm về kinh nghiệm và mong muốn của bạn." },
  { tieuDe: "Bài thực hành ngắn", moTa: "Một bài gần với việc thật, làm trong 2 đến 3 giờ, làm tại nhà." },
  { tieuDe: "Gặp đội và nhận thư mời", moTa: "Gặp những người sẽ làm cùng, trao đổi thu nhập và ngày bắt đầu." },
];

export default async function TuyenDung() {
  const ds = await duLieu.layViTriTuyenDung();
  return (
    <>
      <section className={`${LOP_BANNER} min-h-[calc(100svh-var(--cao-header))]`}>
        <NoiDungBanner
          anh="/images/banner-tuyen-dung.webp"
          moTaAnh="Văn phòng mở với cửa kính lớn, vài người đang làm việc tại bàn"
          lopAnh="object-[45%_60%] sm:object-[50%_55%]"
          duongDan={[{ nhan: "Tuyển dụng", duongDan: "/tuyen-dung" }]}
          tieuDe={
            <>
              Cùng xây AI cho <span className="whitespace-nowrap text-brand-vien">công việc thật</span>
            </>
          }
          lopTieuDe="max-w-[16ch] text-[2.25rem] sm:text-[3.5rem]"
          moTa="Sản phẩm bạn làm ở Kiosk AI sẽ chạy trên phần mềm của bệnh viện, ngân hàng, cửa hàng và cơ quan nhà nước. Hồ sơ gửi về được phản hồi trong 5 ngày làm việc."
        />
      </section>
      <TimViec ds={ds} />

      <KhoiViSao />

      <Khoi>
        <TieuDeKhoi
          tieuDe={
            <>
              Quy trình <span className="text-brand">tuyển dụng</span>
            </>
          }
          moTa="Bốn bước, thường xong trong khoảng hai tuần."
        />
        <DaiBuoc nhan="Các bước tuyển dụng" ds={BUOC} />
        <div className="mt-12 sm:mt-20">
          <KhoiKeuGoi
            anh="/images/demo/trao-doi.webp"
            tieuDe="Chưa thấy vị trí phù hợp?"
            moTa="Gửi hồ sơ cho chúng tôi. Khi có vị trí hợp với bạn, chúng tôi sẽ liên hệ trước."
          >
            <NutUngTuyen kieu="trang">Gửi hồ sơ</NutUngTuyen>
            <NutLienKet href="/ve-chung-toi" kieu="vien-toi">
              Tìm hiểu Kiosk AI
            </NutLienKet>
          </KhoiKeuGoi>
        </div>
      </Khoi>
      <HopUngTuyen ds={ds.map(({ id, ten }) => ({ id, ten }))} />
    </>
  );
}
