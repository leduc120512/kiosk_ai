import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { DaiBuoc } from "@/components/ui/DaiBuoc";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { LOP_BANNER, NoiDungBanner } from "@/components/ui/NoiDungBanner";
import { LuoiThe, type NoiDungThe } from "@/components/ui/TheThongTin";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { LuoiGiaiPhap } from "@/features/giai-phap/LuoiGiaiPhap";
import { MucGiaiPhap } from "@/features/giai-phap/MucGiaiPhap";
import { OGiaiPhap } from "@/features/giai-phap/OGiaiPhap";
import { NutVideo } from "@/features/video/NutVideo";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/** ISR 1 ngày (LAM_MOI.GIAI_PHAP). */
export const revalidate = 86400;

export const metadata = taoMetadata({
  tieuDe: "Giải pháp dịch vụ AI cho doanh nghiệp",
  moTa: "Trợ lý AI trong phần mềm, chatbot đa kênh, kiosk tự phục vụ, AI đọc chứng từ, tự động hoá quy trình. Chạy thử trên dữ liệu của bạn trước khi triển khai.",
  duongDan: "/giai-phap",
});

const DICH_VU: NoiDungThe[] = [
  { bieuTuong: "mat", tieuDe: "Tư vấn và khảo sát", moTa: "Gặp đội của bạn, xem phần mềm đang dùng, chọn việc AI làm được ngay và việc nên để sau." },
  { bieuTuong: "phichcam", tieuDe: "Tích hợp hệ thống", moTa: "Kết nối AI với ERP, CRM, phần mềm kế toán qua API hoặc cơ sở dữ liệu, giữ nguyên quy trình cũ." },
  { bieuTuong: "sach", tieuDe: "Đào tạo và chuyển giao", moTa: "Hướng dẫn người dùng, hướng dẫn đội IT cập nhật tài liệu cho AI và đọc báo cáo." },
  { bieuTuong: "vong", tieuDe: "Vận hành và bảo trì", moTa: "Theo dõi chất lượng câu trả lời, cập nhật mô hình, hỗ trợ khi có sự cố." },
];

const BUOC = [
  { tieuDe: "Khảo sát", moTa: "Tìm hiểu nghiệp vụ và hệ thống đang dùng, chọn việc nên làm trước." },
  { tieuDe: "Chạy thử", moTa: "Dựng bản thử trên dữ liệu thật để đội của bạn dùng thử." },
  { tieuDe: "Triển khai", moTa: "Gắn vào hệ thống chính thức, phân quyền và đào tạo người dùng." },
  { tieuDe: "Đo và cải tiến", moTa: "Theo dõi câu hỏi, đo thời gian tiết kiệm, cập nhật hằng tháng." },
];

export default async function DanhSachGiaiPhap() {
  const ds = await duLieu.layDanhSachGiaiPhap();
  return (
    <>
      <section className={`${LOP_BANNER} sm:min-h-[calc(100svh-var(--cao-header))]`}>
        <NoiDungBanner
          anh="/images/demo/phong-kinh.webp"
          moTaAnh="Dãy phòng làm việc vách kính ánh xanh"
          anhBenPhai
          duongDan={[{ nhan: "Giải pháp dịch vụ", duongDan: "/giai-phap" }]}
          tieuDe={
            <>
              Giải pháp AI gắn vào <span className="whitespace-nowrap text-brand-vien">đúng chỗ</span> doanh nghiệp cần
            </>
          }
          lopTieuDe="text-[2rem] sm:max-w-[22ch] sm:text-[3rem]"
          moTa="Chọn một giải pháp để bắt đầu, hoặc kết hợp nhiều giải pháp trên cùng nguồn dữ liệu. Giải pháp nào cũng được chạy thử trên dữ liệu của bạn trước khi triển khai."
          nut={
            <>
              <NutLienKet href="/#lien-he" kieu="trang" className="px-4 sm:px-5">
                Nhận tư vấn miễn phí
              </NutLienKet>
              <NutLienKet href="/#goi" kieu="vien-toi" className="px-4 sm:px-5">
                Xem gói giải pháp
              </NutLienKet>
              {CAU_HINH_SITE.videoGioiThieu ? <NutVideo video={CAU_HINH_SITE.videoGioiThieu} kieu="toi" /> : null}
            </>
          }
        >
          {/* Desktop: ô trượt xuống khối chi tiết bên dưới. Mobile: dòng gọn mở trang chi tiết, không hiện sáu khối dài. */}
          <nav aria-label="Các giải pháp" className="mt-7 text-ink sm:mt-10">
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
          tieuDe={
            <>
              Dịch vụ <span className="text-brand">đi kèm giải pháp</span>
            </>
          }
          moTa="Chúng tôi không giao phần mềm rồi để đó. Đội ngũ đi cùng bạn từ khảo sát đến vận hành."
        />
        <LuoiThe nhan="Dịch vụ đi kèm" ds={DICH_VU} />
      </Khoi>

      <Khoi>
        <TieuDeKhoi
          tieuDe={
            <>
              Bốn bước <span className="text-brand">triển khai</span>
            </>
          }
          moTa="Bắt đầu nhỏ, đo được kết quả rồi mới mở rộng."
        />
        <DaiBuoc nhan="Các bước triển khai" ds={BUOC} />
        <div className="mt-12 sm:mt-20">
          <KhoiKeuGoi
            tieuDe="Chưa chắc nên bắt đầu từ giải pháp nào?"
            moTa="Kể cho chúng tôi việc đang tốn thời gian nhất. Chuyên viên sẽ gọi lại, tư vấn miễn phí và đề xuất cách bắt đầu."
          >
            <NutLienKet href="/#lien-he" kieu="trang">
              Liên hệ tư vấn
            </NutLienKet>
            <NutLienKet href="/#goi" kieu="vien-toi">
              Xem gói giải pháp
            </NutLienKet>
          </KhoiKeuGoi>
        </div>
      </Khoi>
    </>
  );
}
