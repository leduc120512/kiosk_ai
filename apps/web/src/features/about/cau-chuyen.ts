/** Chữ khối "Câu chuyện" (trang Giới thiệu). Là hàm, gọi lúc dựng: chu() cần bảng chữ đã nạp (xem docs/CHU-WEB.md). */
import { laySite } from "@kiosk-ai/shared/utils";
import { chu } from "@/lib/chu";

export interface ChangCauChuyen {
  /** Nhãn tab, ngắn để vừa ba cột trên mobile. */
  nhan: string;
  tieuDe: string;
  moTa: string;
  /** Ba ý ngắn, hiện thành viên thuốc dưới đoạn văn. */
  diem: string[];
  /** Ảnh .webp trong public/images, hiện bên phải khi chọn tab này. */
  anh: string;
  altAnh: string;
}

/** Chữ cố định của khối. Tiêu đề (có phần tô màu) viết thẳng bằng chuNoi() ở KhoiCauChuyen. */
export const layChuCauChuyen = () => ({
  nhanKhoi: chu("Câu chuyện"),
  moTa: chu("Ba chặng đường từ những câu hỏi nhỏ mỗi ngày đến các giải pháp AI hôm nay."),
  nhanTab: chu("Chặng đường của Kiosk AI"),
  thuongHieu: laySite().ten,
  anhMinhHoa: chu("Ảnh minh hoạ"),
});

export const layChangCauChuyen = (): ChangCauChuyen[] => [
  {
    nhan: chu("Câu hỏi quen"),
    tieuDe: chu("Những câu hỏi nhỏ lặp lại mỗi ngày"),
    moTa: chu(
      "Ở nhiều doanh nghiệp, câu hỏi lặp lại nhiều nhất không phải chuyện lớn. Mỗi câu chỉ mất vài phút để trả lời, nhưng cộng lại là hàng giờ của đội hỗ trợ mỗi ngày, và người dùng thì phải chờ.",
    ),
    diem: [chu("“Nút tạo phiếu ở đâu?”"), chu("“Sao không xuất được báo cáo?”"), chu("“Hồ sơ nộp ở quầy nào?”")],
    anh: "/images/demo/trao-doi.webp",
    altAnh: chu("Hai người ngồi bên máy tính xách tay, một người chỉ cách làm và ghi chú"),
  },
  {
    nhan: chu("Kiosk AI ra đời"),
    tieuDe: chu("Trả lời ngay tại chỗ người dùng đang đứng"),
    moTa: chu(
      "Kiosk AI ra đời để trả lời những câu hỏi đó ngay lúc chúng xuất hiện. Trợ lý chỉ từng bước, khoanh đúng nút trên màn hình, người dùng tự làm xong mà không phải gọi ai.",
    ),
    diem: [chu("Trong phần mềm"), chu("Trên website"), chu("Ở quầy tự phục vụ")],
    anh: "/images/demo/khao-sat.webp",
    altAnh: chu("Nhóm làm việc quanh bàn với giấy ghi chú, phác thảo cách trả lời người dùng"),
  },
  {
    nhan: chu("Mở rộng"),
    tieuDe: chu("Từ trợ lý chỉ đường đến AI cho cả quy trình"),
    moTa: chu(
      "Chúng tôi mở rộng sang chatbot đa kênh, AI đọc chứng từ và tự động hoá quy trình. Cách làm vẫn giữ nguyên: gắn AI vào hệ thống khách hàng đang có, chạy thử trên dữ liệu thật rồi mới triển khai.",
    ),
    diem: [chu("Chatbot đa kênh"), chu("AI đọc chứng từ"), chu("Tự động hoá quy trình")],
    anh: "/images/demo/van-hanh.webp",
    altAnh: chu("Máy tính xách tay hiện biểu đồ theo dõi hiệu quả công việc"),
  },
];
