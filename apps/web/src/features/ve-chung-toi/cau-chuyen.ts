/** Chữ khối "Câu chuyện" (trang Giới thiệu). Gom một chỗ để sau chuyển sang i18n. */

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

export const CHU_CAU_CHUYEN = {
  nhanKhoi: "Câu chuyện",
  tieuDeTruoc: "Bắt đầu từ một câu hỏi",
  tieuDeNhan: "rất quen",
  moTa: "Ba chặng đường từ những câu hỏi nhỏ mỗi ngày đến các giải pháp AI hôm nay.",
  nhanTab: "Chặng đường của Kiosk AI",
  thuongHieu: "Kiosk AI",
  anhMinhHoa: "Ảnh minh hoạ",
} as const;

export const CHANG_CAU_CHUYEN: ChangCauChuyen[] = [
  {
    nhan: "Câu hỏi quen",
    tieuDe: "Những câu hỏi nhỏ lặp lại mỗi ngày",
    moTa: "Ở nhiều doanh nghiệp, câu hỏi lặp lại nhiều nhất không phải chuyện lớn. Mỗi câu chỉ mất vài phút để trả lời, nhưng cộng lại là hàng giờ của đội hỗ trợ mỗi ngày, và người dùng thì phải chờ.",
    diem: ["“Nút tạo phiếu ở đâu?”", "“Sao không xuất được báo cáo?”", "“Hồ sơ nộp ở quầy nào?”"],
    anh: "/images/demo/trao-doi.webp",
    altAnh: "Hai người ngồi bên máy tính xách tay, một người chỉ cách làm và ghi chú",
  },
  {
    nhan: "Kiosk AI ra đời",
    tieuDe: "Trả lời ngay tại chỗ người dùng đang đứng",
    moTa: "Kiosk AI ra đời để trả lời những câu hỏi đó ngay lúc chúng xuất hiện. Trợ lý chỉ từng bước, khoanh đúng nút trên màn hình, người dùng tự làm xong mà không phải gọi ai.",
    diem: ["Trong phần mềm", "Trên website", "Ở quầy tự phục vụ"],
    anh: "/images/demo/khao-sat.webp",
    altAnh: "Nhóm làm việc quanh bàn với giấy ghi chú, phác thảo cách trả lời người dùng",
  },
  {
    nhan: "Mở rộng",
    tieuDe: "Từ trợ lý chỉ đường đến AI cho cả quy trình",
    moTa: "Chúng tôi mở rộng sang chatbot đa kênh, AI đọc chứng từ và tự động hoá quy trình. Cách làm vẫn giữ nguyên: gắn AI vào hệ thống khách hàng đang có, chạy thử trên dữ liệu thật rồi mới triển khai.",
    diem: ["Chatbot đa kênh", "AI đọc chứng từ", "Tự động hoá quy trình"],
    anh: "/images/demo/van-hanh.webp",
    altAnh: "Máy tính xách tay hiện biểu đồ theo dõi hiệu quả công việc",
  },
];
