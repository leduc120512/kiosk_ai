import type { GiaiPhap } from "../types";

export const DS_GIAI_PHAP: GiaiPhap[] = [
  {
    slug: "tro-ly-ai-trong-phan-mem",
    bieuTuong: "chat",
    nhan: "Trong phần mềm",
    tieuDe: "Trợ lý trong website, phần mềm",
    moTaNgan:
      "Học từ hướng dẫn sử dụng, file Word, PDF, video. Gắn vào bằng một dòng mã, biết người dùng đang mở màn hình nào.",
    noiDung: [
      "Người dùng hỏi cách làm, trợ lý chỉ từng bước và khoanh đúng nút trên màn hình.",
      "Trả lời dựa trên tài liệu của bạn, ghi rõ nguồn.",
    ],
    // Có ảnh thì thêm: anh: "/images/giai-phap/tro-ly.webp" (chạy pnpm webp trước).
  },
  {
    slug: "kiosk-ai-tu-phuc-vu",
    bieuTuong: "kiosk",
    nhan: "Tại sảnh chờ",
    tieuDe: "Kiosk AI tự phục vụ",
    moTaNgan:
      "Hiểu tiếng Việt nói và gõ, đọc CCCD gắn chip, in phiếu số thứ tự cho sảnh bệnh viện, ngân hàng, trung tâm hành chính.",
    noiDung: ["Phần cứng và phần mềm trọn gói.", "Nghe tiếng Việt, đọc CCCD, in phiếu."],
  },
  {
    slug: "ai-doc-chung-tu",
    bieuTuong: "chungtu",
    nhan: "Phòng kế toán, kho",
    tieuDe: "AI đọc chứng từ, điền sẵn vào phần mềm",
    moTaNgan:
      "Đọc hoá đơn, phiếu nhập, hợp đồng bản chụp hay bản quét, rồi điền vào ERP, phần mềm kế toán. Người dùng chỉ việc duyệt.",
    noiDung: [
      "Nhận ảnh chụp hoá đơn, căn thẳng, làm rõ ảnh.",
      "Đọc và điền từng trường, người dùng duyệt rồi lưu vào ERP.",
    ],
  },
];
