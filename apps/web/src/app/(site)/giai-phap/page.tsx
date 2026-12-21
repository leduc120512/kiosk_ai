import type { Metadata } from "next";
import { laySite } from "@kiosk-ai/shared/utils";
import { DaiBuoc } from "@/components/ui/DaiBuoc";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { LuoiThe, type NoiDungThe } from "@/components/ui/TheThongTin";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { LuoiGiaiPhap } from "@/features/solutions/LuoiGiaiPhap";
import { MucGiaiPhap } from "@/features/solutions/MucGiaiPhap";
import { OGiaiPhap } from "@/features/solutions/OGiaiPhap";
import { NutVideo } from "@/features/video/NutVideo";
import { chu, chuNoi } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { taoMetadata } from "@/lib/seo";

/** ISR 1 ngày (LAM_MOI.GIAI_PHAP). */
export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  await napChung();
  return taoMetadata({
    tieuDe: chu("Giải pháp dịch vụ AI cho doanh nghiệp"),
    moTa: chu(
      "Trợ lý AI trong phần mềm, chatbot đa kênh, kiosk tự phục vụ, AI đọc chứng từ, tự động hoá quy trình. Chạy thử trên dữ liệu của bạn trước khi triển khai.",
    ),
    duongDan: "/giai-phap",
  });
}

const layDichVu = (): NoiDungThe[] => [
  { bieuTuong: "mat", tieuDe: chu("Tư vấn và khảo sát"), moTa: chu("Gặp đội của bạn, xem phần mềm đang dùng, chọn việc AI làm được ngay và việc nên để sau.") },
  { bieuTuong: "phichcam", tieuDe: chu("Tích hợp hệ thống"), moTa: chu("Kết nối AI với ERP, CRM, phần mềm kế toán qua API hoặc cơ sở dữ liệu, giữ nguyên quy trình cũ.") },
  { bieuTuong: "sach", tieuDe: chu("Đào tạo và chuyển giao"), moTa: chu("Hướng dẫn người dùng, hướng dẫn đội IT cập nhật tài liệu cho AI và đọc báo cáo.") },
  { bieuTuong: "vong", tieuDe: chu("Vận hành và bảo trì"), moTa: chu("Theo dõi chất lượng câu trả lời, cập nhật mô hình, hỗ trợ khi có sự cố.") },
];

const layBuoc = () => [
  { tieuDe: chu("Khảo sát"), moTa: chu("Tìm hiểu nghiệp vụ và hệ thống đang dùng, chọn việc nên làm trước.") },
  { tieuDe: chu("Chạy thử"), moTa: chu("Dựng bản thử trên dữ liệu thật để đội của bạn dùng thử.") },
  { tieuDe: chu("Triển khai"), moTa: chu("Gắn vào hệ thống chính thức, phân quyền và đào tạo người dùng.") },
  { tieuDe: chu("Đo và cải tiến"), moTa: chu("Theo dõi câu hỏi, đo thời gian tiết kiệm, cập nhật hằng tháng.") },
];

export default async function DanhSachGiaiPhap() {
  await napChung();
  const ds = await duLieu.layDanhSachGiaiPhap();
  const video = laySite().videoGioiThieu;
  return (
    <>
      <section className={`${LOP_BANNER} sm:min-h-[calc(100svh-var(--cao-header))]`}>
        <NoiDungBanner
          anh="/images/demo/phong-kinh.webp"
          moTaAnh={chu("Dãy phòng làm việc vách kính ánh xanh")}
          anhBenPhai
          duongDan={[{ nhan: chu("Giải pháp dịch vụ"), duongDan: "/giai-phap" }]}
          tieuDe={chuNoi("Giải pháp AI gắn vào **đúng chỗ** doanh nghiệp cần", undefined, "whitespace-nowrap text-brand-vien")}
          lopTieuDe="text-[2rem] sm:max-w-[22ch] sm:text-[3rem]"
          moTa={chu(
            "Chọn một giải pháp để bắt đầu, hoặc kết hợp nhiều giải pháp trên cùng nguồn dữ liệu. Giải pháp nào cũng được chạy thử trên dữ liệu của bạn trước khi triển khai.",
          )}
          nut={
            <>
              <NutLienKet href="/#lien-he" kieu="trang" className="px-4 sm:px-5">
                {chu("Nhận tư vấn miễn phí")}
              </NutLienKet>
              <NutLienKet href="/#goi" kieu="vien-toi" className="px-4 sm:px-5">
                {chu("Xem gói giải pháp")}
              </NutLienKet>
              {video ? <NutVideo video={video} kieu="toi" /> : null}
            </>
          }
        >
          {/* Desktop: ô trượt xuống khối chi tiết bên dưới. Mobile: dòng gọn mở trang chi tiết, không hiện sáu khối dài. */}
          <nav aria-label={chu("Các giải pháp")} className="mt-7 text-ink sm:mt-10">
            <LuoiGiaiPhap ds={ds} toi="trang" className="sm:hidden" />
            <div className="hidden sm:block">
              <OGiaiPhap ds={ds} />
            </div>
          </nav>
        </NoiDungBanner>
      </section>

      {/* Mỗi giải pháp một section để nền tự xen kẽ xám, trắng (`xen-ke`). Chỉ desktop, mobile đã có danh sách gọn trên banner. */}
      {ds.map((g, i) => (
        <Khoi key={g.slug} id={g.slug} className="hidden sm:block">
          <MucGiaiPhap g={g} daoBen={i % 2 === 1} />
        </Khoi>
      ))}

      <Khoi>
        <TieuDeKhoi
          tieuDe={chuNoi("Dịch vụ **đi kèm giải pháp**")}
          moTa={chu("Chúng tôi không giao phần mềm rồi để đó. Đội ngũ đi cùng bạn từ khảo sát đến vận hành.")}
        />
        <LuoiThe nhan={chu("Dịch vụ đi kèm")} ds={layDichVu()} />
      </Khoi>

      <Khoi>
        <TieuDeKhoi tieuDe={chuNoi("Bốn bước **triển khai**")} moTa={chu("Bắt đầu nhỏ, đo được kết quả rồi mới mở rộng.")} />
        <DaiBuoc nhan={chu("Các bước triển khai")} ds={layBuoc()} />
        <div className="mt-12 sm:mt-20">
          <KhoiKeuGoi
            tieuDe={chu("Chưa chắc nên bắt đầu từ giải pháp nào?")}
            moTa={chu("Kể cho chúng tôi việc đang tốn thời gian nhất. Chuyên viên sẽ gọi lại, tư vấn miễn phí và đề xuất cách bắt đầu.")}
          >
            <NutLienKet href="/#lien-he" kieu="trang">
              {chu("Liên hệ tư vấn")}
            </NutLienKet>
            <NutLienKet href="/#goi" kieu="vien-toi">
              {chu("Xem gói giải pháp")}
            </NutLienKet>
          </KhoiKeuGoi>
        </div>
      </Khoi>
    </>
  );
}
