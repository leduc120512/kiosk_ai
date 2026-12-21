import type { Metadata } from "next";
import { DauTrang } from "@/components/ui/DauTrang";
import { Khoi } from "@/components/ui/Khoi";
import { KhoiKeuGoi } from "@/components/ui/KhoiKeuGoi";
import { NutLienKet } from "@/components/ui/NutBam";
import { LuoiThe, type NoiDungThe } from "@/components/ui/TheThongTin";
import { TieuDeKhoi } from "@/components/ui/TieuDeKhoi";
import { KhoiTinTuc } from "@/features/news/KhoiTinTuc";
import { KhoiCauChuyen } from "@/features/about/KhoiCauChuyen";
import { KhoiCongNghe } from "@/features/about/KhoiCongNghe";
import { KhoiMoDau } from "@/features/about/KhoiMoDau";
import { KhoiUocTinh } from "@/features/about/KhoiUocTinh";
import { chu, chuNoi } from "@/lib/chu";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { taoMetadata } from "@/lib/seo";

/** ISR 10 phút (LAM_MOI.TIN_TUC): nội dung cố định, chỉ khối tin tức đổi theo bài mới. */
export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  await napChung();
  return taoMetadata({
    tieuDe: chu("Giới thiệu: đội ngũ đưa AI vào công việc hằng ngày"),
    moTa: chu(
      "Kiosk AI là đội làm AI cho doanh nghiệp: trợ lý trong phần mềm, kiosk tự phục vụ, AI đọc chứng từ và tự động hoá quy trình.",
    ),
    duongDan: "/ve-chung-toi",
  });
}

const layNguyenTac = (): NoiDungThe[] => [
  { bieuTuong: "phichcam", tieuDe: chu("Làm trên hệ thống sẵn có"), moTa: chu("Không bắt khách hàng thay phần mềm. AI gắn vào website, ERP, ứng dụng đang chạy.") },
  { bieuTuong: "khien", tieuDe: chu("Dữ liệu thuộc về khách hàng"), moTa: chu("Dữ liệu đặt tại Việt Nam hoặc trên máy chủ riêng, không dùng để huấn luyện cho bên khác.") },
  { bieuTuong: "bieudo", tieuDe: chu("Đo bằng việc thật"), moTa: chu("Mỗi dự án có chỉ số rõ: số câu AI trả lời đúng, thời gian tiết kiệm, số phiếu xử lý.") },
  { bieuTuong: "mat", tieuDe: chu("Nói thẳng, làm đủ"), moTa: chu("Việc gì AI chưa làm tốt, chúng tôi nói trước. Chạy thử trước khi ký hợp đồng.") },
];

const layDoiNgu = (): NoiDungThe[] => [
  { bieuTuong: "agent", anh: "/images/demo/ky-su-ai.webp", tieuDe: chu("Kỹ sư AI"), moTa: chu("Xây mô hình hiểu tiếng Việt, tra cứu tài liệu và đọc chứng từ.") },
  { bieuTuong: "ma", anh: "/images/demo/ky-su-phan-mem.webp", tieuDe: chu("Kỹ sư phần mềm"), moTa: chu("Gắn AI vào website, ERP, ứng dụng của khách hàng và làm phần mềm kiosk.") },
  { bieuTuong: "nguoi", anh: "/images/demo/tu-van.webp", tieuDe: chu("Tư vấn triển khai"), moTa: chu("Khảo sát nghiệp vụ, dựng bản chạy thử, đào tạo người dùng.") },
  { bieuTuong: "tainghe", anh: "/images/demo/ho-tro.webp", tieuDe: chu("Hỗ trợ khách hàng"), moTa: chu("Theo dõi chất lượng câu trả lời, cập nhật tài liệu cho AI hằng tuần.") },
];

export default async function VeChungToi() {
  await napChung();
  const tin = await duLieu.layDanhSachBaiViet();
  return (
    <>
      <DauTrang
        duongDan={[{ nhan: chu("Giới thiệu"), duongDan: "/ve-chung-toi" }]}
        tieuDe={chuNoi("Chúng tôi đưa AI vào **công việc hằng ngày** của doanh nghiệp Việt", undefined, "whitespace-nowrap text-brand")}
        moTa={chu(
          "Kiosk AI là đội ngũ kỹ sư AI và phần mềm. Chúng tôi làm trợ lý, chatbot, kiosk và công cụ đọc chứng từ chạy ngay trên hệ thống doanh nghiệp đang dùng, nói tiếng Việt và hiểu đúng nghiệp vụ.",
        )}
      />
      <KhoiMoDau />
      <KhoiCauChuyen />
      <Khoi>
        <TieuDeKhoi
          tieuDe={chuNoi("Những điều chúng tôi **giữ trong mọi dự án**")}
          moTa={chu("Bốn nguyên tắc giúp khách hàng yên tâm đưa AI vào hệ thống đang chạy.")}
        />
        <LuoiThe nhan={chu("Nguyên tắc làm việc")} ds={layNguyenTac()} />
      </Khoi>
      <KhoiCongNghe />
      <Khoi id="uoc-tinh">
        <TieuDeKhoi
          tieuDe={chuNoi("Ước tính **giờ làm việc tiết kiệm**", undefined, "whitespace-nowrap text-brand")}
          moTa={chu("Kéo theo số liệu của bạn. Phép tính để hình dung, không phải cam kết.")}
        />
        <KhoiUocTinh />
      </Khoi>
      <Khoi>
        <TieuDeKhoi
          tieuDe={chuNoi("Đội ngũ **làm từ đầu đến cuối**")}
          moTa={chu("Một nhóm đi cùng dự án từ buổi khảo sát đến khi AI chạy ổn định.")}
        />
        <LuoiThe nhan={chu("Đội ngũ")} ds={layDoiNgu()} />
        <div className="mt-7 flex justify-center">
          <NutLienKet href="/tuyen-dung" kieu="vien">
            {chu("Xem vị trí đang tuyển")}
          </NutLienKet>
        </div>
      </Khoi>
      <KhoiTinTuc ds={tin} />
      <Khoi>
        <KhoiKeuGoi
          anh="/images/demo/gap-mat.webp"
          tieuDe={chu("Muốn xem AI làm được gì cho doanh nghiệp bạn?")}
          moTa={chu("Kể cho chúng tôi việc đang tốn thời gian nhất, chuyên viên sẽ gọi lại và tư vấn miễn phí.")}
        >
          <NutLienKet href="/#lien-he" kieu="trang">
            {chu("Liên hệ tư vấn")}
          </NutLienKet>
          <NutLienKet href="/giai-phap" kieu="vien-toi">
            {chu("Xem giải pháp")}
          </NutLienKet>
        </KhoiKeuGoi>
      </Khoi>
    </>
  );
}
