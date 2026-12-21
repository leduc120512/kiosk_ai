import type { DuLieuTrangChu } from "@kiosk-ai/shared/types";
import { DS_GIAI_PHAP } from "./giai-phap";

/** Ba giải pháp có hoạt cảnh ở khối "Xem AI làm việc ra sao". */
const SLUG_NOI_BAT = ["tro-ly-ai-trong-phan-mem", "kiosk-ai-tu-phuc-vu", "ai-doc-chung-tu"];

/** Danh sách lặp trang chủ: chữ nạp lần đầu vào MongoDB (sửa ở quản trị, Trang > Trang web > Trang chủ); biểu tượng, ảnh từng thẻ theo code. */
export const DU_LIEU_TRANG_CHU: DuLieuTrangChu = {
  nganhNghe: [
    { id: "benh-vien", bieuTuong: "benhvien", ten: "Bệnh viện, phòng khám" },
    { id: "ngan-hang", bieuTuong: "nganhang", ten: "Ngân hàng, tài chính" },
    { id: "hanh-chinh", bieuTuong: "hanhchinh", ten: "Hành chính công" },
    { id: "ban-le", bieuTuong: "banle", ten: "Bán lẻ, chuỗi cửa hàng" },
    { id: "giao-duc", bieuTuong: "giaoduc", ten: "Giáo dục" },
    { id: "san-xuat", bieuTuong: "sanxuat", ten: "Sản xuất, kho vận" },
  ],
  tinhNang: [
    {
      id: "tro-ly",
      bieuTuong: "chat",
      tieuDe: "Trợ lý AI trong phần mềm",
      moTa: "Người dùng hỏi cách làm, trợ lý chỉ từng bước và khoanh đúng nút trên màn hình.",
      chiTiet: "Gắn vào website hoặc phần mềm đang dùng bằng một dòng mã, học từ file hướng dẫn và video có sẵn.",
      duongDan: "/giai-phap/tro-ly-ai-trong-phan-mem",
    },
    {
      id: "da-kenh",
      bieuTuong: "kenh",
      tieuDe: "Chatbot đa kênh",
      moTa: "Trả lời khách trên website, Zalo, Messenger từ cùng một kho kiến thức.",
      chiTiet: "Câu khó thì chuyển cho nhân viên trực, kèm tóm tắt để khách không phải kể lại từ đầu.",
      duongDan: "/giai-phap/chatbot-da-kenh",
    },
    {
      id: "kiosk",
      bieuTuong: "kiosk",
      tieuDe: "Kiosk AI tự phục vụ",
      moTa: "Phần cứng và phần mềm trọn gói, nghe tiếng Việt, đọc CCCD, in phiếu.",
      chiTiet: "Đặt ở sảnh bệnh viện, ngân hàng, bộ phận một cửa, nối với hệ thống xếp hàng có sẵn.",
      duongDan: "/giai-phap/kiosk-ai-tu-phuc-vu",
    },
    {
      id: "chung-tu",
      bieuTuong: "chungtu",
      tieuDe: "AI đọc chứng từ",
      moTa: "Đọc hoá đơn, phiếu nhập, hợp đồng rồi điền sẵn vào ERP, kế toán.",
      chiTiet: "Ô nào AI chưa chắc thì tô vàng để kế toán kiểm lại, còn lại chỉ việc bấm duyệt.",
      duongDan: "/giai-phap/ai-doc-chung-tu",
    },
    {
      id: "quy-trinh",
      bieuTuong: "agent",
      tieuDe: "AI tự động hoá quy trình",
      moTa: "Phân loại yêu cầu, tóm tắt hồ sơ, gợi ý xử lý, chuyển đúng người.",
      chiTiet: "Email, phiếu yêu cầu, đơn từ về một chỗ; người nhận việc thấy ngay tóm tắt và hạn xử lý.",
      duongDan: "/giai-phap/tu-dong-hoa-quy-trinh",
    },
    {
      id: "du-lieu-rieng",
      bieuTuong: "dulieu",
      tieuDe: "Huấn luyện trên dữ liệu riêng",
      moTa: "AI học từ tài liệu nội bộ, chạy trên cloud hoặc máy chủ của bạn.",
      chiTiet: "Dữ liệu không ra ngoài, phân quyền theo phòng ban; chọn gói xây riêng thì bạn giữ mã nguồn.",
      duongDan: "/giai-phap/ai-rieng-tren-du-lieu-rieng",
    },
  ],
  giaiPhapNoiBat: DS_GIAI_PHAP.filter((g) => SLUG_NOI_BAT.includes(g.slug)),
  buocTrienKhai: [
    { id: "b1", tieuDe: "Khảo sát, gom dữ liệu", moTa: "Gặp đội vận hành, gom tài liệu và những câu người dùng hay hỏi.", anh: "/images/demo/khao-sat.webp", moTaAnh: "Nhóm người ngồi quanh bàn, ghi ý kiến lên giấy nhớ" },
    { id: "b2", tieuDe: "Huấn luyện, chạy thử", moTa: "AI học tài liệu của bạn, chạy với một nhóm nhỏ để đo độ chính xác.", anh: "/images/demo/huan-luyen.webp", moTaAnh: "Hai bàn tay đang gõ trên máy tính xách tay" },
    { id: "b3", tieuDe: "Vận hành, cải tiến", moTa: "Mở cho mọi người dùng, theo dõi và bổ sung kiến thức hằng tháng.", anh: "/images/demo/van-hanh.webp", moTaAnh: "Người dùng xem biểu đồ theo dõi trên máy tính xách tay" },
  ],
  goiDichVu: [
    {
      id: "dung-thu",
      ten: "Dùng thử",
      moTa: "Gắn trợ lý vào một website hoặc phần mềm để thấy hiệu quả trước.",
      gia: "Miễn phí",
      ghiChuGia: "Trong thời gian chạy thử",
      nutBam: "Đăng ký dùng thử",
      noiBat: false,
      quyenLoi: ["1 trợ lý AI", "Nạp tài liệu hướng dẫn có sẵn", "Gắn vào website bằng một dòng mã", "Hỗ trợ qua Zalo, email"],
    },
    {
      id: "doanh-nghiep",
      ten: "Doanh nghiệp",
      moTa: "Dùng trên cloud của Kiosk AI, mở rộng theo nhu cầu.",
      gia: "Theo mức sử dụng",
      ghiChuGia: "Tính theo số lượt hỏi, số kiosk",
      nutBam: "Nhận báo giá",
      noiBat: true,
      quyenLoi: ["Nhiều trợ lý, nhiều kênh", "Kiosk AI và chatbot đa kênh", "AI đọc chứng từ", "Báo cáo, theo dõi câu chưa trả lời được", "Hỗ trợ ưu tiên"],
    },
    {
      id: "xay-rieng",
      ten: "Xây riêng",
      moTa: "Phiên bản AI riêng cho doanh nghiệp, cơ quan cần kiểm soát dữ liệu.",
      gia: "Theo dự án",
      ghiChuGia: "Tính theo quy mô và yêu cầu",
      nutBam: "Nhận báo giá",
      noiBat: false,
      quyenLoi: ["Toàn bộ tính năng gói Doanh nghiệp", "Cài trên máy chủ của bạn", "Sở hữu mã nguồn", "Tích hợp ERP, CRM, hệ thống nội bộ", "Đào tạo đội vận hành"],
    },
  ],
  cauHoi: [
    { id: "q1", hoi: "Kiosk AI làm những gì?", dap: "Chúng tôi làm AI cho doanh nghiệp: trợ lý trả lời trong phần mềm, chatbot đa kênh, kiosk tự phục vụ, AI đọc chứng từ và tự động hoá quy trình." },
    { id: "q2", hoi: "Trợ lý có trả lời sai không?", dap: "Trợ lý chỉ trả lời dựa trên tài liệu bạn cung cấp và ghi rõ nguồn. Khi không chắc, nó nói chưa có thông tin và chuyển cho nhân viên." },
    { id: "q3", hoi: "Dữ liệu của tôi để ở đâu?", dap: "Gói cloud đặt tại máy chủ trong nước. Gói Xây riêng cài trên hạ tầng của bạn." },
    { id: "q4", hoi: "Có phải sửa phần mềm đang dùng không?", dap: "Không. Trợ lý gắn bằng một dòng mã hoặc plugin." },
    { id: "q5", hoi: "Bao lâu thì chạy được?", dap: "Gói Dùng thử chạy trong vài ngày. Dự án kiosk, tích hợp thường vài tuần, tuỳ khảo sát." },
  ],
};
