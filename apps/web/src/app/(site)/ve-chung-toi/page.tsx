import { DauTrang } from "@/components/ui/DauTrang";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { LuoiThe, type NoiDungThe } from "@/components/ui/TheThongTin";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { KhoiTinTuc } from "@/features/tin-tuc/KhoiTinTuc";
import { KhoiCauChuyen } from "@/features/ve-chung-toi/KhoiCauChuyen";
import { KhoiCongNghe } from "@/features/ve-chung-toi/KhoiCongNghe";
import { KhoiMoDau } from "@/features/ve-chung-toi/KhoiMoDau";
import { KhoiUocTinh } from "@/features/ve-chung-toi/KhoiUocTinh";
import { duLieu } from "@/lib/du-lieu";
import { taoMetadata } from "@/lib/seo";

/** ISR 10 phút (LAM_MOI.TIN_TUC): nội dung cố định, chỉ khối tin tức đổi theo bài mới. */
export const revalidate = 600;

export const metadata = taoMetadata({
  tieuDe: "Giới thiệu: đội ngũ đưa AI vào công việc hằng ngày",
  moTa: "Kiosk AI là đội làm AI cho doanh nghiệp: trợ lý trong phần mềm, kiosk tự phục vụ, AI đọc chứng từ và tự động hoá quy trình.",
  duongDan: "/ve-chung-toi",
});

const NGUYEN_TAC: NoiDungThe[] = [
  { bieuTuong: "phichcam", tieuDe: "Làm trên hệ thống sẵn có", moTa: "Không bắt khách hàng thay phần mềm. AI gắn vào website, ERP, ứng dụng đang chạy." },
  { bieuTuong: "khien", tieuDe: "Dữ liệu thuộc về khách hàng", moTa: "Dữ liệu đặt tại Việt Nam hoặc trên máy chủ riêng, không dùng để huấn luyện cho bên khác." },
  { bieuTuong: "bieudo", tieuDe: "Đo bằng việc thật", moTa: "Mỗi dự án có chỉ số rõ: số câu AI trả lời đúng, thời gian tiết kiệm, số phiếu xử lý." },
  { bieuTuong: "mat", tieuDe: "Nói thẳng, làm đủ", moTa: "Việc gì AI chưa làm tốt, chúng tôi nói trước. Chạy thử trước khi ký hợp đồng." },
];

const DOI_NGU: NoiDungThe[] = [
  { bieuTuong: "agent", anh: "/images/demo/ky-su-ai.webp", tieuDe: "Kỹ sư AI", moTa: "Xây mô hình hiểu tiếng Việt, tra cứu tài liệu và đọc chứng từ." },
  { bieuTuong: "ma", anh: "/images/demo/ky-su-phan-mem.webp", tieuDe: "Kỹ sư phần mềm", moTa: "Gắn AI vào website, ERP, ứng dụng của khách hàng và làm phần mềm kiosk." },
  { bieuTuong: "nguoi", anh: "/images/demo/tu-van.webp", tieuDe: "Tư vấn triển khai", moTa: "Khảo sát nghiệp vụ, dựng bản chạy thử, đào tạo người dùng." },
  { bieuTuong: "tainghe", anh: "/images/demo/ho-tro.webp", tieuDe: "Hỗ trợ khách hàng", moTa: "Theo dõi chất lượng câu trả lời, cập nhật tài liệu cho AI hằng tuần." },
];

export default async function VeChungToi() {
  const tin = await duLieu.layDanhSachBaiViet();
  return (
    <>
      <DauTrang
        duongDan={[{ nhan: "Giới thiệu", duongDan: "/ve-chung-toi" }]}
        tieuDe={
          <>
            Chúng tôi đưa AI vào <span className="whitespace-nowrap text-brand">công việc hằng ngày</span> của doanh nghiệp Việt
          </>
        }
        moTa="Kiosk AI là đội ngũ kỹ sư AI và phần mềm. Chúng tôi làm trợ lý, chatbot, kiosk và công cụ đọc chứng từ chạy ngay trên hệ thống doanh nghiệp đang dùng, nói tiếng Việt và hiểu đúng nghiệp vụ."
      />
      <KhoiMoDau />
      <KhoiCauChuyen />
      <Khoi>
        <TieuDeKhoi
          tieuDe={
            <>
              Những điều chúng tôi <span className="text-brand">giữ trong mọi dự án</span>
            </>
          }
          moTa="Bốn nguyên tắc giúp khách hàng yên tâm đưa AI vào hệ thống đang chạy."
        />
        <LuoiThe nhan="Nguyên tắc làm việc" ds={NGUYEN_TAC} />
      </Khoi>
      <KhoiCongNghe />
      <Khoi id="uoc-tinh">
        <TieuDeKhoi
          tieuDe={
            <>
              Ước tính <span className="whitespace-nowrap text-brand">giờ làm việc tiết kiệm</span>
            </>
          }
          moTa="Kéo theo số liệu của bạn. Phép tính để hình dung, không phải cam kết."
        />
        <KhoiUocTinh />
      </Khoi>
      <Khoi>
        <TieuDeKhoi
          tieuDe={
            <>
              Đội ngũ <span className="text-brand">làm từ đầu đến cuối</span>
            </>
          }
          moTa="Một nhóm đi cùng dự án từ buổi khảo sát đến khi AI chạy ổn định."
        />
        <LuoiThe nhan="Đội ngũ" ds={DOI_NGU} />
        <div className="mt-7 flex justify-center">
          <NutLienKet href="/tuyen-dung" kieu="vien">
            Xem vị trí đang tuyển
          </NutLienKet>
        </div>
      </Khoi>
      <KhoiTinTuc ds={tin} />
      <Khoi>
        <KhoiKeuGoi
          anh="/images/demo/gap-mat.webp"
          tieuDe="Muốn xem AI làm được gì cho doanh nghiệp bạn?"
          moTa="Kể cho chúng tôi việc đang tốn thời gian nhất, chuyên viên sẽ gọi lại và tư vấn miễn phí."
        >
          <NutLienKet href="/#lien-he" kieu="trang">
            Liên hệ tư vấn
          </NutLienKet>
          <NutLienKet href="/giai-phap" kieu="vien-toi">
            Xem giải pháp
          </NutLienKet>
        </KhoiKeuGoi>
      </Khoi>
    </>
  );
}
